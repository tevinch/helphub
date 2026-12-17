import java.io.IOException;
import java.nio.file.*;
import java.sql.DriverManager;
import java.util.*;
import net.sf.jailer.ExecutionContext;
import net.sf.jailer.datamodel.DataModel;

public class Check {
    private static void check(boolean condition) {
        if (!condition) throw new AssertionError();
    }

    public static void main(String[] args) throws Exception {
        Path root = Files.createTempDirectory("model-check-");
        try {
            Path full = Files.createDirectory(root.resolve("full"));
            Path list = root.resolve("keep.txt");
            StringBuilder tables = new StringBuilder();
            StringBuilder columns = new StringBuilder();
            StringBuilder wanted = new StringBuilder();
            for (int i = 0; i < 6002; i++) {
                String table = (i % 2 == 0 ? "SALES." : "ARCHIVE.") + "T" + i / 2;
                if (i < 20) wanted.append(table).append('\n');
                tables.append(table).append("; N; ID INTEGER; ; example;\n");
                columns.append(table).append("; ID INTEGER; PARENT INTEGER;\n");
            }
            Files.writeString(full.resolve("table.csv"), tables);
            Files.writeString(full.resolve("column.csv"), columns);
            Files.writeString(full.resolve("association.csv"), """
                    SALES.T0; ARCHIVE.T0; B; n:1; A.PARENT = B.ID; manual; user;
                    SALES.T0; SALES.T0; B; n:1; A.PARENT = B.ID; self; user;
                    SALES.T0; ARCHIVE.T999; B; n:1; A.PARENT = B.ID; drop1; user;
                    ARCHIVE.T999; SALES.T0; B; n:1; A.PARENT = B.ID; drop2; user;
                    """);
            Files.writeString(full.resolve("displayname.csv"), "SALES.T0; Orders\\; Current\n");
            Files.writeString(full.resolve("columnorder.csv"), "SALES.T0.PARENT; HI\n");
            Files.writeString(full.resolve("comment.csv"), "SALES.T0; Custom note\n");
            Files.writeString(list, wanted);

            var originals = new HashMap<Path, String>();
            try (var files = Files.list(full)) {
                for (var file : files.toList()) originals.put(file, Files.readString(file));
            }
            Path output = root.resolve("demo");
            String[] inputs = {full.toString(), list.toString(), output.toString()};
            Subset.main(inputs);
            try {
                Subset.main(inputs);
                throw new AssertionError("Existing output accepted");
            } catch (IOException expected) {
                check(expected.getMessage().contains("new folder"));
            }
            var context = new ExecutionContext();
            context.setDatamodelFolder(output.toString());
            DataModel model = new DataModel(context);
            var table = model.getTable("SALES.T0");
            check(model.getTables().size() == 20 && model.namedAssociations.size() == 4);
            check(model.getTable("ARCHIVE.T999") == null);
            check(model.getDisplayName(table).equals("Orders; Current"));
            check(model.getComment(table, null).equals("Custom note"));
            check(table.getColumns().get(0).name.equals("PARENT"));
            var join = model.namedAssociations.get("manual");
            check(join.getAuthor().equals("user") && join.source == table);
            check(join.destination == model.getTable("ARCHIVE.T0"));
            check(model.namedAssociations.get("inverse-manual").destination == table);
            check(model.namedAssociations.containsKey("self"));
            check(Files.readAllLines(output.resolve("association.csv")).size() == 2);

            // Exercise only the synthetic join defined above, on an in-memory database.
            try (var db = DriverManager.getConnection("jdbc:h2:mem:test");
                 var sql = db.createStatement()) {
                sql.execute("CREATE SCHEMA SALES");
                sql.execute("CREATE SCHEMA ARCHIVE");
                sql.execute("CREATE TABLE SALES.T0 (ID INT PRIMARY KEY, PARENT INT)");
                sql.execute("CREATE TABLE ARCHIVE.T0 (ID INT PRIMARY KEY, PARENT INT)");
                sql.execute("INSERT INTO SALES.T0 VALUES (1, 9), (2, 6)");
                sql.execute("INSERT INTO ARCHIVE.T0 VALUES (9, NULL), (6, NULL)");
                try (var rows = sql.executeQuery("SELECT B.ID FROM " + join.source.getName() +
                        " A JOIN " + join.destination.getName() + " B ON " +
                        join.getUnrestrictedJoinCondition() + " WHERE A.ID = 1")) {
                    check(rows.next() && rows.getInt(1) == 9 && !rows.next());
                }
            }
            inputs[2] = root.resolve("second").toString();
            Files.writeString(list, "SALES.T0\nARCHIVE.T3111\n");
            try {
                Subset.main(inputs);
                throw new AssertionError("Missing table accepted");
            } catch (IOException expected) {
                check(expected.getMessage().contains("ARCHIVE.T3111"));
                check(Files.notExists(Path.of(inputs[2])));
            }
            Files.writeString(list, "SALES.T0\n");
            Subset.main(inputs);
            check(Files.readString(Path.of(inputs[2], "association.csv")).startsWith("SALES.T0; SALES.T0;"));
            for (var entry : originals.entrySet())
                check(Files.readString(entry.getKey()).equals(entry.getValue()));
            System.out.println("Passed 6002 -> 20 tables, join 1 -> 9, repeat and input checks");
        } finally {
            try (var entries = Files.walk(root)) {
                for (var path : entries.sorted(Comparator.reverseOrder()).toList()) Files.delete(path);
            }
        }
    }
}
