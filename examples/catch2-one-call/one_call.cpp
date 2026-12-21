#include "catch_amalgamated.hpp"
#include <iostream>
#include <stdexcept>

struct Reader {
    int value;
    bool offline = false;

    int read() const {
        std::clog << "read called\n";
        if (offline) throw std::runtime_error("reader offline");
        return value;
    }
};

TEST_CASE("The expected value passes") {
    const Reader source{42};
    REQUIRE(source.read() == 42);
}

TEST_CASE("A nonthrowing call can still return the wrong value") {
    const Reader source{41};
    REQUIRE_NOTHROW(source.read());  // Passes even though the value is 41.
}

TEST_CASE("A void operation only needs to finish") {
    const auto flush = []() { std::clog << "flush called\n"; };
    REQUIRE_NOTHROW(flush());
}

// Hidden so the default run stays green. Select either tag explicitly.
TEST_CASE("Wrong value", "[.][wrong]") {
    const Reader source{41};
    REQUIRE(source.read() == 42);
}

TEST_CASE("Unexpected exception", "[.][throws]") {
    const Reader source{42, true};
    REQUIRE(source.read() == 42);
}
