use anyhow::{Context, Result};
use std::{env, fs, io, io::Write, path::Path};

pub fn run() -> Result<()> {
    let argument = env::args_os().nth(1).context("Provide an input file")?;
    let path = Path::new(&argument);
    let text =
        fs::read_to_string(path).with_context(|| format!("Could not read {}", path.display()))?;

    io::stdout()
        .lock()
        .write_all(text.as_bytes())
        .context("Could not write the output")?;

    Ok(())
}
