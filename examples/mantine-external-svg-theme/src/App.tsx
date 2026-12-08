import { Button, Container, Group, MantineProvider, Paper, Stack, Text, Textarea, Title, useMantineColorScheme } from '@mantine/core';

type Theme = 'light' | 'dark';

function ThemeExample({ forcedTheme }: { forcedTheme?: Theme }) {
  const { setColorScheme } = useMantineColorScheme();
  return (
    <Container size="sm" py="xl">
      <Stack gap="lg">
        <Title order={1}>One SVG, both themes</Title>
        <Text>The illustration is a separate SVG file. Choose a theme, or let Auto follow your system.</Text>
        <Group>
          {(['light', 'dark', 'auto'] as const).map((theme) => (
            <Button key={theme} onClick={() => setColorScheme(theme)} disabled={Boolean(forcedTheme)}>
              {theme[0].toUpperCase() + theme.slice(1)}
            </Button>
          ))}
        </Group>
        {forcedTheme && <Text>This page uses a fixed {forcedTheme} theme.</Text>}
        <Paper withBorder p="md" radius="md">
          <img src="/scene.svg" alt="A small house beside a tree" width="480" height="260" className="illustration" />
        </Paper>
        <Textarea label="Notes" defaultValue="A place to keep your notes" />
      </Stack>
    </Container>
  );
}

export function App({ forcedTheme }: { forcedTheme?: Theme }) {
  return (
    <MantineProvider defaultColorScheme="auto" forceColorScheme={forcedTheme}>
      <ThemeExample forcedTheme={forcedTheme} />
    </MantineProvider>
  );
}
