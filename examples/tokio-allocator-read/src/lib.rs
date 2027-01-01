use std::{alloc::Allocator, io};
use tokio::io::{AsyncRead, AsyncReadExt};

/// Append through EOF, keeping bytes already appended on an I/O error.
pub async fn append_to_end<R: AsyncRead + Unpin, A: Allocator>(
    reader: &mut R,
    out: &mut Vec<u8, A>,
) -> io::Result<usize> {
    let start = out.len();
    let mut chunk = [0u8; 8192];
    loop {
        let n = match reader.read(&mut chunk).await {
            Ok(0) => return Ok(out.len() - start),
            Ok(n) => n,
            Err(e) if e.kind() == io::ErrorKind::Interrupted => continue,
            Err(e) => return Err(e),
        };
        out.try_reserve(n).map_err(io::Error::other)?;
        out.extend_from_slice(&chunk[..n]);
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::{
        alloc::System,
        pin::Pin,
        task::{Context, Poll},
    };
    use tokio::io::ReadBuf;

    fn runtime() -> tokio::runtime::Runtime {
        tokio::runtime::Builder::new_current_thread()
            .build()
            .unwrap()
    }

    fn consume(bytes: Vec<u8, System>, expected: &[u8]) {
        assert_eq!(bytes.as_slice(), expected);
        assert!(bytes.capacity() - bytes.len() >= 20);
    }

    #[test]
    fn reads_binary_file_into_system_vec() {
        runtime().block_on(async {
            let path = std::env::current_exe().unwrap();
            let expected = std::fs::read(&path).unwrap();
            assert!(expected.len() > 8192);
            let mut file = tokio::fs::File::open(path).await.unwrap();
            let mut out = Vec::new_in(System);
            let count = append_to_end(&mut file, &mut out).await.unwrap();
            assert_eq!(count, expected.len());
            out.try_reserve(20).unwrap();
            consume(out, &expected);
        });
    }

    struct ShortReads(u8);
    impl AsyncRead for ShortReads {
        fn poll_read(
            mut self: Pin<&mut Self>,
            _: &mut Context<'_>,
            buf: &mut ReadBuf<'_>,
        ) -> Poll<io::Result<()>> {
            self.0 += 1;
            match self.0 {
                1 => return Poll::Ready(Err(io::ErrorKind::Interrupted.into())),
                2 => buf.put_slice(b"ab"),
                3 => buf.put_slice(b"c"),
                4 => return Poll::Ready(Err(io::ErrorKind::InvalidData.into())),
                _ => panic!("unexpected read"),
            }
            Poll::Ready(Ok(()))
        }
    }

    #[test]
    fn short_reads_interruption_and_error() {
        runtime().block_on(async {
            let mut out = Vec::new_in(System);
            out.push(b'!');
            let e = append_to_end(&mut ShortReads(0), &mut out)
                .await
                .unwrap_err();
            assert_eq!(e.kind(), io::ErrorKind::InvalidData);
            assert_eq!(out.as_slice(), b"!abc");
        });
    }

    #[test]
    fn appends_and_counts_only_new_bytes() {
        runtime().block_on(async {
            let mut reader: &[u8] = b"\0b";
            let mut out = Vec::new_in(System);
            out.push(b'a');
            assert_eq!(append_to_end(&mut reader, &mut out).await.unwrap(), 2);
            assert_eq!(append_to_end(&mut reader, &mut out).await.unwrap(), 0);
            assert_eq!(out.as_slice(), b"a\0b");
        });
    }
}
