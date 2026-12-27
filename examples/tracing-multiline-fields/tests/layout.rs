use std::process::Command;

fn run(args: &[&str]) -> String {
    let result = Command::new(env!("CARGO_BIN_EXE_multiline-events"))
        .args(args)
        .output()
        .unwrap();
    assert!(result.status.success());
    assert!(result.stderr.is_empty());
    let text = String::from_utf8(result.stdout).unwrap();
    assert!(!text.contains("Filtered trace"));
    assert!(!text.contains('\x1b'));
    text
}

#[test]
fn validation_fields_start_on_their_own_lines() {
    let pretty = run(&["--pretty"]);
    assert!(pretty.contains("\n  - Threads\n, id: \"CHECKS\""));
    let output = run(&[]);
    assert!(output.contains(
        "DEBUG render::validation\n  Checks enabled\n    - Objects\n    - Threads\n    id: CHECKS\n    layers: [\"core\", \"surface\"]\n"
    ));
    assert_eq!(output.matches("    in frame index=7\n").count(), 2);
    assert_eq!(output.matches("    at main.rs:").count(), 4);
    for line in output
        .lines()
        .filter_map(|s| s.strip_prefix("    at main.rs:"))
    {
        assert!(line.parse::<u32>().unwrap() > 0);
    }
}

#[test]
fn a_late_message_precedes_the_fields_and_preserves_internal_blank_lines() {
    let output = run(&["--no-location"]);
    assert!(!output.contains("    at "));
    assert!(!output.contains('\r'));
    assert!(output.contains(
        "DEBUG render::details\n  Frame β\n  \n    retry\n    attempt: 2\n    detail: one\n      two\n    in frame index=7\n\n"
    ));
}

#[test]
fn surrounding_events_keep_their_own_headers_and_fields() {
    let output = run(&["--no-location"]);
    let blocks: Vec<_> = output.trim_end().split("\n\n").collect();
    assert_eq!(blocks.len(), 4);
    for event in &blocks {
        let time = event.split_whitespace().next().unwrap();
        assert!(time.strip_suffix('s').unwrap().parse::<f64>().unwrap() >= 0.0);
    }
    assert!(blocks[0].ends_with(" INFO render\n  Ready"));
    assert!(blocks[1].contains(" DEBUG render::validation\n"));
    assert!(blocks[2].contains(" DEBUG render::details\n"));
    assert!(blocks[3].ends_with(" INFO render\n    frames: 3\n    done: true"));
}
