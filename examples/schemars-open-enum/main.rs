use schemars::{generate::SchemaSettings, JsonSchema, Schema};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};

/// A color in the published palette.
#[derive(Serialize, Deserialize, JsonSchema)]
#[serde(rename_all = "lowercase")]
#[non_exhaustive]
#[schemars(transform = open_string_enum)]
pub enum Color {
    Red,
    Green,
    Blue,
}

fn open_string_enum(schema: &mut Schema) {
    // Only handle a plain string enum. Keep any existing anyOf.
    if schema.get("type").and_then(Value::as_str) != Some("string") || schema.get("anyOf").is_some()
    {
        return;
    }
    if let Some(values) = schema.remove("enum") {
        schema.insert(
            "anyOf".into(),
            json!([{"enum": values}, {"type": "string"}]),
        );
    }
}

fn output_schema<T: JsonSchema>() -> Schema {
    SchemaSettings::draft2020_12()
        .for_serialize()
        .into_generator()
        .into_root_schema_for::<T>()
}

fn main() {
    println!(
        "{}",
        serde_json::to_string_pretty(&output_schema::<Color>()).unwrap()
    );
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn uses_the_wire_names_and_keeps_metadata() {
        let schema = output_schema::<Color>().to_value();
        assert_eq!(schema["title"], "Color");
        assert_eq!(schema["description"], "A color in the published palette.");
        assert_eq!(schema["type"], "string");
        assert!(schema.get("enum").is_none());
        let names = json!([Color::Red, Color::Green, Color::Blue]);
        assert_eq!(names, json!(["red", "green", "blue"]));
        assert_eq!(
            schema["anyOf"],
            json!([{"enum": names}, {"type": "string"}])
        );
        assert_eq!(schema, output_schema::<Color>().to_value());
    }

    #[test]
    fn opens_only_the_named_type_in_a_document() {
        #[derive(JsonSchema, Serialize)]
        struct Swatch {
            color: Color,
            copies: u8,
        }

        let doc = output_schema::<Swatch>().to_value();
        assert_eq!(doc["properties"]["color"]["$ref"], "#/$defs/Color");
        let color = &doc["$defs"]["Color"];
        assert_eq!(color["anyOf"], output_schema::<Color>().to_value()["anyOf"]);
        assert!(color.get("enum").is_none());
        assert_eq!(doc["properties"]["copies"]["type"], "integer");
        assert_eq!(doc["required"], json!(["color", "copies"]));
    }

    #[test]
    fn the_rust_reader_still_requires_a_known_variant() {
        assert!(matches!(
            serde_json::from_str::<Color>(r#""red""#),
            Ok(Color::Red)
        ));
        assert!(serde_json::from_str::<Color>(r#""violet""#).is_err());
    }
}
