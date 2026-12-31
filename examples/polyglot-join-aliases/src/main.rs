use polyglot_sql::builder::{col, select, table, SelectBuilder};
use polyglot_sql::expressions::{Expression, Identifier};
use polyglot_sql::{generate, parse_one, DialectType};

/// Pass developer-defined table names and simple aliases in JOIN order.
fn with_aliases(
    query: SelectBuilder,
    targets: &[(&str, &str)],
) -> Result<Expression, &'static str> {
    let mut ast = query.build();
    let Expression::Select(select) = &mut ast else {
        return Err("expected a SELECT");
    };
    if select.joins.len() != targets.len() {
        return Err("expected one entry per join");
    }
    for (join, &(expected, name)) in select.joins.iter_mut().zip(targets) {
        if join.this != table(expected).into_inner() {
            return Err("unexpected join target or order");
        }
        let Expression::Table(target) = &mut join.this else {
            return Err("expected a table");
        };
        target.alias = Some(Identifier::new(name));
        target.alias_explicit_as = true;
    }
    Ok(ast)
}

fn query() -> SelectBuilder {
    select(["r.id", "d.title", "p.id"])
        .from_expr(table("tenantdb.resources").alias("r"))
        .join(
            "tenantdb.discussions",
            col("d.id").eq(col("r.resource_key")),
        )
        .left_join(
            "tenantdb.posts",
            col("p.discussion_id")
                .eq(col("d.id"))
                .and(col("p.deleted_at").is_null()),
        )
        .where_(col("r.hidden_at").is_null())
        .order_by([col("r.id").asc()])
}

const TARGETS: &[(&str, &str)] = &[("tenantdb.discussions", "d"), ("tenantdb.posts", "p")];

fn main() -> Result<(), Box<dyn std::error::Error>> {
    let ast = with_aliases(query(), TARGETS)?;
    let sql = generate(&ast, DialectType::TiDB)?;
    parse_one(&sql, DialectType::TiDB)?;
    println!("{sql}");
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn catches_drift() {
        assert!(with_aliases(query(), &TARGETS[..1]).is_err());
        assert!(with_aliases(query(), &[TARGETS[1], TARGETS[0]]).is_err());
    }

    #[test]
    fn preserves_join_conditions_and_other_clauses() {
        let Expression::Select(before) = query().build() else {
            panic!()
        };
        let Expression::Select(after) = with_aliases(query(), TARGETS).unwrap() else {
            panic!()
        };
        assert_eq!(before.from, after.from);
        assert_eq!(before.expressions, after.expressions);
        assert_eq!(before.where_clause, after.where_clause);
        assert_eq!(before.order_by, after.order_by);
        for (a, b) in before.joins.iter().zip(&after.joins) {
            assert_eq!(a.on, b.on);
            assert_eq!(a.kind, b.kind);
        }
    }
}
