# screenshot-draw

Extensão do GNOME Shell 51 em TypeScript 7 que deixa desenhar na tela de captura e grava o
desenho no print. Leia `doc/` antes de mexer.

## Regras deste repositório

- Mesma estrutura do quick-settings-notifications e do waydroid-integration: a mudança no
  Shell é uma `Feature` (`src/feature/`) que herda de `UndoableFeature`; o `disable()` deixa
  a `ScreenshotUI` exatamente como estava.
- Internos da `ScreenshotUI` (`_stageScreenshot`, `_saveScreenshot`, botões de modo...) só
  por `src/infra/gnome/screenshotUIInternals.ts`, que confere a forma antes de devolver.
- `domain/`, `service/` e `style/` não importam valor de `gi://`. É o que deixa o `bun test`
  rodar.
- Forma nova: id em `Tool`, comportamento de crescimento em `SHAPE_KINDS`
  (`domain/drawing/shape.ts`), desenho em `RENDERERS` (`domain/render/renderShape.ts`),
  geometria pura em `domain/geometry/`, ícone em `src/ui/icons.ts` (+ SVG em `icons/`),
  rótulo em `src/ui/labels.ts` e atalho em `TOOL_SHORTCUTS`. Teste primeiro.
- Cor nova: uma linha em `PALETTE`. O CSS da amostra sai dela (`buildStylesheet`).
- Ícone próprio é SVG simbólico feito só de PREENCHIMENTO (`fill`, `fill-rule="evenodd"`
  para contorno). O St recolore `*-symbolic.svg` trocando o `fill`: traço com `stroke` vira
  bloco cheio.
- Imports por alias (`tsconfig.base.json` e `bunfig.toml`). Seletor de CSS sempre `.ssd-`.
- Texto de tela em inglês no código com `_("...")`, traduzido em `po/pt_BR.po`.
- `src/` não tem comentário (o teste `sourceComments` reprova). O porquê mora em `doc/`.
- Portão de saída: `bun run format:check && bun run lint && bun run typecheck && bun test`.
  Mudança visual ou de captura só está pronta depois de conferida no shell headless
  (`doc/testes.md`).

## Duplicado de propósito

`scripts/i18n/messageCatalog.ts`, `scripts/install.ts`, `scripts/pack.ts`,
`scripts/extract-messages.ts`, `scripts/build/moduleTranspiler.ts` (e o teste dele), os
testes `sourceComments`, `messageCatalog`, `undoStack`, `undoableFeature`, `runAll` e
`featureSet`, as configs de oxlint/oxfmt, `src/types/gi.d.ts`, `src/types/shell.d.ts`,
`src/domain/undo/`, `src/domain/feature/feature.ts`, `undoableFeature.ts` e
`src/service/featureSet.ts` vieram do waydroid-integration. `scripts/build.ts` diverge por
não ter `prefs` nem schema e por gerar o CSS e copiar `icons/`. `dev/headless/` veio do
new-notifications, com prefixo `sd`.

## Armadilhas

- No mutter 51 a `ScreenshotUI` NÃO emite `key-press-event` (a tecla é tratada antes, pelo
  binding pool). O sinal `event` chega: os atalhos filtram `Clutter.EventType.KEY_PRESS` ali.
- `Shell.Screenshot.composite_to_stream` está tipado só com callback nos `@girs`. Use a forma
  callback + `composite_to_stream_finish` (funciona com ou sem o `_promisify` do Shell).
- O Cairo do GJS não dá acesso aos bytes da `ImageSurface`: a camada passa por um PNG
  temporário no `XDG_RUNTIME_DIR` para virar `GdkPixbuf` (`readOverlayPixbuf`).
- O `_stageScreenshotContainer` troca de pai na abertura (vai do `screenshotUIGroup` para
  dentro da `ScreenshotUI`). A camada de desenho é filha dele e acompanha a troca; não a
  ponha direto na `ScreenshotUI`.
- O captador do ponteiro tem de ficar ACIMA dos seletores de tela (eles cobrem o monitor no
  modo Tela) e ABAIXO do `_primaryMonitorBin` (painel e barra). `_rebuildMonitorBins`
  reinsere bins abaixo do `_primaryMonitorBin`, por isso `syncOverlay` reposiciona o
  captador toda vez.
- A posição da barra é `translation_x/y` sobre o lugar do layout, limitada ao monitor só
  no ARRASTE. Não recalcule ao abrir: no `notify::visible` o `_primaryMonitorBin` ainda
  mede 0x0 e a conta joga a barra para a borda. Troca de monitor zera a posição.
- Fechar a tela de captura (`closed`) apaga o desenho e volta para a ferramenta de seleção;
  cor e espessura ficam.
