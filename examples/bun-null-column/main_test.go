package main

import (
	"testing"

	"github.com/uptrace/bun"
	"github.com/uptrace/bun/dialect/pgdialect"
)

func Example() {
	main()
	// Output:
	// UPDATE "books" AS "book" SET "title" = 'Revised', "subtitle" = DEFAULT WHERE ("book"."id" = 7)
	// UPDATE "books" AS "book" SET "title" = 'Revised', "subtitle" = NULL WHERE ("book"."id" = 7)
	// UPDATE "books" AS "book" SET "title" = 'Revised' WHERE ("book"."id" = 7)
	// UPDATE "books" AS "book" SET "title" = 'Revised', "subtitle" = NULL WHERE ("book"."id" = 7)
}

func TestNonNilValue(t *testing.T) {
	db := bun.NewDB(nil, pgdialect.New())
	text := "A reader's guide"
	book := &Book{ID: 8, Title: "Second", Subtitle: &text}
	const want = `UPDATE "books" AS "book" SET "title" = 'Second', "subtitle" = 'A reader''s guide' WHERE ("book"."id" = 8)`
	if got := update(db, book).String(); got != want {
		t.Fatalf("unexpected SQL: %s", got)
	}
}
