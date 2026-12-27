mod multiline;

use multiline::Multiline;
use tracing::{debug, info, info_span, trace, Level};

fn main() {
    let args: Vec<_> = std::env::args().skip(1).collect();
    let subscriber = tracing_subscriber::fmt()
        .with_ansi(false)
        .with_max_level(Level::DEBUG);

    if args.iter().any(|arg| arg == "--pretty") {
        subscriber
            .pretty()
            .with_timer(tracing_subscriber::fmt::time::uptime())
            .init();
    } else {
        let show_location = !args.iter().any(|arg| arg == "--no-location");
        subscriber
            .event_format(Multiline::new(show_location))
            .init();
    }

    info!(target: "render", "Ready");
    {
        let _frame = info_span!("frame", index = 7).entered();
        let checks = "Checks enabled\n  - Objects\n  - Threads\n";
        debug!(target: "render::validation", id = "CHECKS", layers = ?["core", "surface"], "{checks}");
        debug!(target: "render::details", attempt = 2, message = "Frame β\r\n\r\n  retry", detail = "one\ntwo\n");
    }
    info!(target: "render", frames = 3, done = true);
    trace!(target: "render", "Filtered trace");
}
