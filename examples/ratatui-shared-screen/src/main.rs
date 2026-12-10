mod screen;

#[cfg(not(target_arch = "wasm32"))]
fn main() -> std::io::Result<()> {
    use crossterm::event::{self, Event, KeyCode, KeyEventKind};
    use screen::{Change, Screen};

    ratatui::run(|terminal| -> std::io::Result<()> {
        let mut screen = Screen::default();
        loop {
            terminal.draw(|frame| screen.draw(frame))?;
            if let Event::Key(key) = event::read()? {
                if key.kind == KeyEventKind::Release {
                    continue;
                }
                match key.code {
                    KeyCode::Char('j') => screen.apply(Change::Increase),
                    KeyCode::Char('k') => screen.apply(Change::Decrease),
                    KeyCode::Char('q') => break,
                    _ => {}
                }
            }
        }
        Ok(())
    })
}

#[cfg(target_arch = "wasm32")]
fn main() -> std::io::Result<()> {
    use ratzilla::{DomBackend, WebRenderer, event::KeyCode, ratatui::Terminal};
    use screen::{Change, Screen};
    use std::{cell::RefCell, rc::Rc};

    let screen = Rc::new(RefCell::new(Screen::default()));
    let inputs = Rc::clone(&screen);
    let mut terminal = Terminal::new(DomBackend::new()?)?;
    terminal.on_key_event(move |key| match key.code {
        KeyCode::Char('j') => inputs.borrow_mut().apply(Change::Increase),
        KeyCode::Char('k') => inputs.borrow_mut().apply(Change::Decrease),
        _ => {}
    })?;
    terminal.draw_web(move |frame| screen.borrow().draw(frame));
    Ok(())
}
