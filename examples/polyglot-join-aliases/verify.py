"""Use SQLite's shared SQL subset to check row behavior on synthetic data."""
import sqlite3
import subprocess


def verify():
    sql = subprocess.check_output(["cargo", "run", "--quiet", "--locked"], text=True).strip()
    print(sql)
    assert "JOIN tenantdb.discussions AS d ON" in sql
    assert "LEFT JOIN tenantdb.posts AS p ON" in sql
    db = sqlite3.connect(":memory:")
    db.executescript("""
        ATTACH DATABASE ':memory:' AS tenantdb;
        CREATE TABLE tenantdb.resources(id, resource_key, hidden_at);
        CREATE TABLE tenantdb.discussions(id, title);
        CREATE TABLE tenantdb.posts(id, discussion_id, deleted_at);
        INSERT INTO tenantdb.resources VALUES
            (1, 11, NULL), (2, 12, NULL), (3, 13, NULL), (4, 14, 'hidden');
        INSERT INTO tenantdb.discussions VALUES
            (11, 'red'), (12, 'green'), (14, 'hidden');
        INSERT INTO tenantdb.posts VALUES
            (100, 11, NULL), (101, 11, 'gone'), (102, 12, 'gone');
    """)
    assert db.execute(sql).fetchall() == [(1, "red", 100), (2, "green", None)]
    db.execute("INSERT INTO tenantdb.posts VALUES (103, 12, NULL)")
    assert db.execute(sql).fetchall() == [(1, "red", 100), (2, "green", 103)]
    try:
        db.execute(sql.replace("discussions AS d ON", "discussions ON"))
    except sqlite3.OperationalError as error:
        assert "no such column: d." in str(error)
    else:
        raise AssertionError("an undefined alias unexpectedly resolved")
    print("JOIN, LEFT JOIN, ON filter, WHERE filter and missing alias checks passed.")


if __name__ == "__main__":
    verify()
