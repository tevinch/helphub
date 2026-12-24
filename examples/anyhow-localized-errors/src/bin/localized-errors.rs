use anyhow_localized_errors::run;
use std::process::ExitCode;

fn main() -> ExitCode {
    match run() {
        Ok(()) => ExitCode::SUCCESS,
        Err(err) => {
            let label = "Unable to continue";
            eprintln!("{label}: {err:#}");
            ExitCode::FAILURE
        }
    }
}
