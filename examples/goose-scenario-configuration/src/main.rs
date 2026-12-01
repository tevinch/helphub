use std::net::SocketAddr;
use std::sync::Arc;
use std::time::Duration;

use clap::{Args, Parser, ValueEnum};
use goose::config::GooseConfiguration;
use goose::goose::{Transaction, TransactionFunction};
use goose::prelude::*;

#[derive(Parser)]
#[command(about = "Run one Goose scenario against a local HTTP fixture")]
struct Options {
    #[command(flatten)]
    fixture: FixtureOptions,

    #[command(flatten)]
    settings: Settings,
}

#[derive(Args)]
struct FixtureOptions {
    /// Loopback origin, for example http://127.0.0.1:8000.
    #[arg(short = 'H', long, value_parser = loopback_origin)]
    host: String,

    /// Goose user count. This example uses one user.
    #[arg(short, long, default_value_t = 1, value_parser = one_user)]
    users: usize,

    /// Goose iteration count. This example uses one iteration.
    #[arg(long, default_value_t = 1, value_parser = one_iteration)]
    iterations: usize,

    /// Suppress Goose's informational log messages.
    #[arg(short, long, action = clap::ArgAction::Count)]
    quiet: u8,
}

impl FixtureOptions {
    fn into_goose_config(self) -> GooseConfiguration {
        let mut config = GooseConfiguration::default();
        config.host = Some(self.host);
        config.users = Some(self.users);
        config.iterations = Some(self.iterations);
        config.quiet = self.quiet;
        config.no_telnet = true;
        config.no_websocket = true;
        config
    }
}

#[derive(Args)]
struct Settings {
    /// Add this variant as a query parameter on each request.
    #[arg(long, value_enum)]
    variant: Option<Variant>,

    /// Send an extra request after the primary request.
    #[arg(long)]
    include_extra: bool,
}

#[derive(Clone, Copy, ValueEnum)]
enum Variant {
    Compact,
    Detailed,
}

impl Settings {
    fn path(&self, route: &str) -> String {
        match self.variant {
            Some(Variant::Compact) => format!("{route}?variant=compact"),
            Some(Variant::Detailed) => format!("{route}?variant=detailed"),
            None => route.to_owned(),
        }
    }
}

fn loopback_origin(value: &str) -> Result<String, &'static str> {
    value
        .strip_prefix("http://")
        .and_then(|address| address.parse::<SocketAddr>().ok())
        .filter(|address| address.ip().is_loopback() && address.port() != 0)
        .map(|address| format!("http://{address}"))
        .ok_or("provide an explicit HTTP loopback address and port")
}

fn one_user(value: &str) -> Result<usize, &'static str> {
    if value == "1" {
        Ok(1)
    } else {
        Err("this example uses one user")
    }
}

fn one_iteration(value: &str) -> Result<usize, &'static str> {
    if value == "1" {
        Ok(1)
    } else {
        Err("this example uses one iteration")
    }
}

fn configured_transaction(settings: Settings) -> Transaction {
    let settings = Arc::new(settings);
    let run: TransactionFunction = Arc::new(move |user| {
        let settings = Arc::clone(&settings);
        Box::pin(async move {
            user.set_client_builder(
                reqwest::Client::builder()
                    .no_proxy()
                    .redirect(reqwest::redirect::Policy::none())
                    .timeout(Duration::from_secs(4)),
            )
            .await?;

            user.get(&settings.path("/primary"))
                .await?
                .discard_body()
                .await?;
            if settings.include_extra {
                user.get(&settings.path("/extra"))
                    .await?
                    .discard_body()
                    .await?;
            }
            Ok(())
        })
    });
    Transaction::new(run).set_name("configured requests")
}

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let options = Options::parse();
    let scenario =
        scenario!("Local fixture").register_transaction(configured_transaction(options.settings));
    let result = GooseAttack::initialize_with_config(options.fixture.into_goose_config())?
        .register_scenario(scenario)
        .execute()
        .await?;

    if result.requests.is_empty()
        || result
            .requests
            .values()
            .any(|request| request.fail_count != 0)
        || !result.transaction_errors.is_empty()
    {
        return Err(std::io::Error::other("the fixture request failed").into());
    }
    Ok(())
}
