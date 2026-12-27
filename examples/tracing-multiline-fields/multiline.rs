use std::fmt;
use tracing::{
    field::{Field, Visit},
    Event, Subscriber,
};
use tracing_subscriber::{
    fmt::{
        format::Writer,
        time::{self, FormatTime},
        FmtContext, FormatEvent, FormatFields, FormattedFields,
    },
    registry::LookupSpan,
};

pub struct Multiline {
    clock: time::Uptime,
    show_location: bool,
}

impl Multiline {
    pub fn new(show_location: bool) -> Self {
        Self {
            clock: time::uptime(),
            show_location,
        }
    }
}

#[derive(Default)]
struct Fields {
    message: Option<String>,
    other: Vec<(String, String)>,
}

impl Visit for Fields {
    fn record_str(&mut self, field: &Field, value: &str) {
        if field.name() == "message" {
            self.message = Some(value.to_owned());
        } else {
            self.other.push((field.name().to_owned(), value.to_owned()));
        }
    }

    fn record_debug(&mut self, field: &Field, value: &dyn fmt::Debug) {
        self.record_str(field, &format!("{value:?}"));
    }
}

// Escape terminal controls after splitting text into lines.
fn text(value: &str) -> String {
    let mut out = String::new();
    for c in value.chars() {
        if c.is_control() {
            out.extend(c.escape_default());
        } else {
            out.push(c);
        }
    }
    out
}

impl<S, N> FormatEvent<S, N> for Multiline
where
    S: Subscriber + for<'a> LookupSpan<'a>,
    N: for<'a> FormatFields<'a> + 'static,
{
    fn format_event(
        &self,
        ctx: &FmtContext<'_, S, N>,
        mut out: Writer<'_>,
        event: &Event<'_>,
    ) -> fmt::Result {
        let meta = event.metadata();
        let mut fields = Fields::default();
        event.record(&mut fields);

        self.clock.format_time(&mut out)?;
        writeln!(out, " {} {}", meta.level(), text(meta.target()))?;
        if let Some(message) = fields.message {
            for line in message.lines() {
                writeln!(out, "  {}", text(line))?;
            }
        }
        for (name, value) in fields.other {
            let mut lines = value.lines();
            writeln!(
                out,
                "    {}: {}",
                text(&name),
                text(lines.next().unwrap_or_default())
            )?;
            for line in lines {
                writeln!(out, "      {}", text(line))?;
            }
        }

        if self.show_location {
            if let (Some(file), Some(line)) = (meta.file(), meta.line()) {
                writeln!(out, "    at {}:{line}", text(file))?;
            }
        }
        if let Some(scope) = ctx.event_scope() {
            for span in scope.from_root() {
                write!(out, "    in {}", text(span.name()))?;
                let extensions = span.extensions();
                if let Some(values) = extensions.get::<FormattedFields<N>>() {
                    if !values.is_empty() {
                        write!(out, " {}", text(values))?;
                    }
                }
                writeln!(out)?;
            }
        }
        writeln!(out)
    }
}

#[cfg(test)]
mod tests {
    #[test]
    fn terminal_controls_remain_visible_as_text() {
        assert_eq!(super::text("β \x1b[31m\r"), r"β \u{1b}[31m\r");
    }
}
