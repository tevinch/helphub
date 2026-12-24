use anyhow::Context;
use std::{fs, io, process::Command};

const LOCALIZED: &str = env!("CARGO_BIN_EXE_localized-errors");
const DEFAULT: &str = env!("CARGO_BIN_EXE_result-main");

#[test]
fn successful_runs_have_identical_output() {
    for binary in [LOCALIZED, DEFAULT] {
        let output = Command::new(binary).arg("sample.txt").output().unwrap();
        assert_eq!(output.status.code(), Some(0));
        assert_eq!(output.stdout, include_bytes!("../sample.txt"));
        assert!(output.stderr.is_empty());
    }
}

#[test]
fn missing_file_keeps_the_cause_and_uses_the_chosen_label() {
    let path = "missing-for-example.txt";
    let cause = fs::read_to_string(path).unwrap_err();
    assert_eq!(cause.kind(), io::ErrorKind::NotFound);
    let cause_text = cause.to_string();
    let context = format!("Could not read {path}");
    let error = Err::<(), _>(cause).context(context.clone()).unwrap_err();
    assert_eq!(error.to_string(), context);
    assert_eq!(format!("{error:#}"), format!("{context}: {cause_text}"));

    let default = Command::new(DEFAULT).arg(path).output().unwrap();
    assert!(default.status.code().is_some_and(|code| code != 0));
    assert!(default.stdout.is_empty());
    let default_stderr = String::from_utf8(default.stderr).unwrap();
    assert!(default_stderr.starts_with(&format!("Error: {context}\n")));
    assert_eq!(default_stderr.matches(&cause_text).count(), 1);

    let localized = Command::new(LOCALIZED).arg(path).output().unwrap();
    assert!(localized.status.code().is_some_and(|code| code != 0));
    assert!(localized.stdout.is_empty());
    assert_eq!(
        String::from_utf8(localized.stderr).unwrap(),
        format!("Unable to continue: {error:#}\n"),
    );
}

#[test]
fn missing_argument_uses_the_same_label() {
    let output = Command::new(LOCALIZED).output().unwrap();
    assert!(output.status.code().is_some_and(|code| code != 0));
    assert!(output.stdout.is_empty());
    assert_eq!(
        output.stderr,
        b"Unable to continue: Provide an input file\n"
    );
}
