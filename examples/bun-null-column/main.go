// Print the PostgreSQL statements without opening a connection.
package main

import (
	"fmt"

	"github.com/uptrace/bun"
	"github.com/uptrace/bun/dialect/pgdialect"
)

type Book struct {
	ID       int64 `bun:",pk"`
	Title    string
	Subtitle *string
	Notes    string
}

func update(db *bun.DB, book *Book) *bun.UpdateQuery {
	return db.NewUpdate().Model(book).Column("title", "subtitle").WherePK()
}

func main() {
	db := bun.NewDB(nil, pgdialect.New())
	book := &Book{ID: 7, Title: "Revised"}
	fmt.Println(update(db, book).String())
	fmt.Println(update(db, book).Value("subtitle", "NULL").String())
	fmt.Println(update(db, book).OmitZero().String())
	fmt.Println(update(db, book).OmitZero().Value("subtitle", "NULL").String())
}
