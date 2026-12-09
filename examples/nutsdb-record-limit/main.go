package main

import (
	"bytes"
	"encoding/binary"
	"errors"
	"fmt"
	"log"
	"os"
	"reflect"

	"github.com/nutsdb/nutsdb"
)

const bucket = "cache"
const capacity = 2

func keyFor(sequence uint64) []byte {
	return binary.BigEndian.AppendUint64(nil, sequence)
}

// putFIFO uses a dedicated KV database with persistent, sequence-numbered entries.
// New entries receive increasing sequence numbers. Updating an entry reuses its number.
func putFIFO(db *nutsdb.DB, sequence uint64, value string) error {
	key := keyFor(sequence)
	return db.Update(func(tx *nutsdb.Tx) error {
		// NutsDB maintains RecordCount when MaxWriteRecordCount is enabled.
		// Read it inside the write transaction, before any keys are changed.
		if db.RecordCount != 0 {
			exists, err := tx.Has(bucket, key)
			if err != nil {
				return err
			}
			if !exists {
				newest, err := tx.GetMaxKey(bucket)
				if err != nil {
					return err
				}
				if bytes.Compare(key, newest) <= 0 {
					return fmt.Errorf("a new sequence must be greater than the newest cached sequence")
				}
				if db.RecordCount == capacity {
					oldest, err := tx.GetMinKey(bucket)
					if err != nil {
						return err
					}
					if err := tx.Delete(bucket, oldest); err != nil {
						return err
					}
				}
			}
		}
		return tx.Put(bucket, key, []byte(value), nutsdb.Persistent)
	})
}

func expect(db *nutsdb.DB, want map[uint64]string) error {
	return db.View(func(tx *nutsdb.Tx) error {
		keys, values, err := tx.GetAll(bucket)
		if err != nil {
			return err
		}
		got := make(map[uint64]string)
		for i, k := range keys {
			got[binary.BigEndian.Uint64(k)] = string(values[i])
		}
		if !reflect.DeepEqual(got, want) {
			return fmt.Errorf("got %v, expected %v", got, want)
		}
		return nil
	})
}

func beforeRestart(db *nutsdb.DB) error {
	if err := db.Update(func(tx *nutsdb.Tx) error { return tx.NewKVBucket(bucket) }); err != nil {
		return err
	}
	if err := putFIFO(db, 9, "first"); err != nil {
		return err
	}
	if err := putFIFO(db, 10, "second"); err != nil {
		return err
	}

	err := db.Update(func(tx *nutsdb.Tx) error {
		return tx.Put(bucket, keyFor(11), []byte("third"), nutsdb.Persistent)
	})
	if !errors.Is(err, nutsdb.ErrTxnExceedWriteLimit) {
		return fmt.Errorf("expected a record-limit error, got %v", err)
	}
	fmt.Println("A plain insert at capacity hit the record limit.")
	if err := putFIFO(db, 9, "updated"); err != nil {
		return err
	}
	if err := expect(db, map[uint64]string{9: "updated", 10: "second"}); err != nil {
		return err
	}
	if err := putFIFO(db, 11, "third"); err != nil {
		return err
	}
	if err := expect(db, map[uint64]string{10: "second", 11: "third"}); err != nil {
		return err
	}
	if err := putFIFO(db, 12, "fourth"); err != nil {
		return err
	}
	if err := putFIFO(db, 9, "out of order"); err == nil {
		return errors.New("accepted an older missing sequence")
	}
	return expect(db, map[uint64]string{11: "third", 12: "fourth"})
}

func afterRestart(db *nutsdb.DB) error {
	if err := expect(db, map[uint64]string{11: "third", 12: "fourth"}); err != nil {
		return err
	}
	if err := putFIFO(db, 13, "fifth"); err != nil {
		return err
	}
	return expect(db, map[uint64]string{12: "fourth", 13: "fifth"})
}

func run() error {
	dir, err := os.MkdirTemp("", "record-limit-")
	if err != nil {
		return err
	}
	defer os.RemoveAll(dir)
	opts := nutsdb.DefaultOptions
	opts.Dir = dir
	opts.EntryIdxMode = nutsdb.HintKeyAndRAMIdxMode
	opts.EnableHintFile = true
	opts.EnableMergeV2 = true
	opts.MaxWriteRecordCount = capacity
	for _, phase := range []func(*nutsdb.DB) error{beforeRestart, afterRestart} {
		db, err := nutsdb.Open(opts)
		if err != nil {
			return err
		}
		result := phase(db)
		if err := errors.Join(result, db.Close()); err != nil {
			return err
		}
	}
	fmt.Println("FIFO evicted 9, then 10, then 11 after reopening. Keys 12 and 13 remain.")
	return nil
}

func main() {
	if err := run(); err != nil {
		log.Fatal(err)
	}
}
