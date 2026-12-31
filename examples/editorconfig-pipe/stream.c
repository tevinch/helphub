#define _POSIX_C_SOURCE 200809L
#include <ctype.h>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <editorconfig/editorconfig.h>

static int lookup(const char *path) {
    editorconfig_handle h = editorconfig_handle_init();
    if (!h) return 1;

    int rc = editorconfig_parse(path, h);
    if (rc != 0) {
        fprintf(stderr, "%s: %s\n", path, editorconfig_get_error_msg(rc));
        editorconfig_handle_destroy(h);
        return 1;
    }

    printf("[%s]\n", path);
    int count = editorconfig_handle_get_name_value_count(h);
    for (int i = 0; i < count; ++i) {
        const char *key, *value;
        editorconfig_handle_get_name_value(h, i, &key, &value);
        printf("%s=%s\n", key, value);
    }
    // Even a file with zero matching properties needs a complete frame.
    putchar('\n');
    int failed = fflush(stdout) == EOF || ferror(stdout);
    return editorconfig_handle_destroy(h) != 0 || failed;
}

int main(void) {
    char *line = NULL;
    size_t size = 0;
    ssize_t n;
    int failed = 0;
    while ((n = getline(&line, &size, stdin)) >= 0) {
        if (memchr(line, '\0', (size_t)n)) {
            fputs("NUL in path\n", stderr);
            failed = 1;
            break;
        }
        while (n && isspace((unsigned char)line[n - 1])) --n;
        line[n] = '\0';
        char *path = line;
        while (isspace((unsigned char)*path)) ++path;
        if (*path && lookup(path)) {
            failed = 1;
            break;
        }
    }
    free(line);
    return failed || !feof(stdin) || ferror(stdin);
}
