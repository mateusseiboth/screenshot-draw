# Arquitetura

Camadas iguais às do quick-settings-notifications e do waydroid-integration:

| Pasta | Papel | Pode importar `gi://`? |
| --- | --- | --- |
| `src/domain` | Regras puras: quadro de anotações, ferramentas, paleta, geometria das formas, plano de desenho, atalhos | Não |
| `src/service` | Orquestração com portas: qual captura roda, despacho dos atalhos, ciclo das features | Não |
| `src/infra` | Adaptadores: internos da `ScreenshotUI`, Cairo, composição da imagem final | Sim |
| `src/ui` | Atores St: barra, camada de desenho, captador do ponteiro, ícones e rótulos | Sim |
| `src/feature` | Mudança no Shell com desfazer (`ScreenshotDrawFeature`) | Sim |
| `src/style` | CSS gerado a partir da paleta (`stylesheet.css` no build) | Não |
| `src/app` | Raiz de composição | Sim |

## Onde a extensão entra na tela de captura

`Main.screenshotUI` (classe `ScreenshotUI` de `ui/screenshot.js`) é criada uma vez no boot
do Shell e reaproveitada a cada abertura. A feature acrescenta três atores e substitui um
método:

- **Camada de desenho** (`St.DrawingArea`) dentro do `_stageScreenshotContainer`, logo acima
  do `_stageScreenshot`. Fica sob o escurecimento do seletor de área e sob o cursor
  congelado, como se fizesse parte da imagem.
- **Captador do ponteiro** (`St.Widget` do tamanho do stage) logo abaixo do
  `_primaryMonitorBin`. Só fica visível e reativo com uma ferramenta de desenho escolhida;
  na ferramenta de seleção o clique segue para o seletor de área original. Durante o arraste
  ele segura o ponteiro com `global.stage.grab`, para o traço não parar ao passar por cima
  do painel.
- **Barra** no `_primaryMonitorBin`, no topo do monitor principal. As dicas usam a classe
  `Tooltip` exportada pelo próprio `screenshot.js`.
- **`_saveScreenshot`** é sobrescrito na instância (não no protótipo). Sem desenho, ou fora
  dos modos Seleção e Tela, chama o original. Com desenho, roda a captura com anotações; se
  ela falhar, registra o erro e salva o print original (`runCapture`).

## A imagem com o desenho

`captureAnnotatedScreenshot` (`src/infra/gnome/annotatedScreenshot.ts`):

1. `Shell.Screenshot.composite_to_stream` recorta a textura congelada na região escolhida
   (em pixels físicos, com o cursor se "mostrar ponteiro" estiver ligado) e devolve um
   `GdkPixbuf`.
2. As formas são pintadas numa `Cairo.ImageSurface` do tamanho do recorte, com a
   transformação de `exportTransform` (coordenada lógica do stage para pixel do recorte;
   cobre escala fracionária).
3. O Cairo do GJS não expõe os bytes da superfície: ela vai para um PNG temporário no
   `XDG_RUNTIME_DIR`, volta como `GdkPixbuf` e é composta sobre o recorte.
4. O resultado vira textura (`St.ImageContent.set_bytes`) e entra no `captureScreenshot`
   exportado pelo Shell, que cuida do som, da área de transferência, do arquivo, do
   histórico de recentes e da notificação. Por fim emite `screenshot-taken`, como o original.

O mesmo plano de desenho (`renderShapes`, contra a porta `Canvas`) pinta a tela e a imagem
salva, então o que se vê é o que se grava.
