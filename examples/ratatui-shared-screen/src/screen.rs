use ratatui::{
    Frame,
    widgets::{Block, Paragraph},
};

#[derive(Default)]
pub struct Screen {
    count: i32,
}

pub enum Change {
    Increase,
    Decrease,
}

impl Screen {
    pub fn apply(&mut self, change: Change) {
        self.count = match change {
            Change::Increase => self.count.saturating_add(1),
            Change::Decrease => self.count.saturating_sub(1),
        };
    }

    pub fn draw(&self, frame: &mut Frame) {
        let body = format!("Count: {}\nj: increase   k: decrease", self.count);
        frame.render_widget(
            Paragraph::new(body).block(Block::bordered().title("Shared screen")),
            frame.area(),
        );
    }
}
