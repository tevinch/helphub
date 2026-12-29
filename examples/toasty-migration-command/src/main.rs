use toasty::{Db, migration::MigrationSet};

static MIGRATIONS: MigrationSet = toasty::embed_migrations!();

#[tokio::main(flavor = "current_thread")]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    if !std::env::args_os().skip(1).eq(["apply"]) {
        return Err("usage: migrate-notes apply".into());
    }

    // Put your application's preflight checks here, before any connection.
    eprintln!("Applying notes migrations");
    let db = Db::builder().connect("sqlite:./notes-demo.sqlite").await?;
    let report = MIGRATIONS.apply(&db).await?;
    println!("applied={} skipped={}", report.applied(), report.skipped());
    Ok(())
}
