# Testes

## Unitários

`bun test` cobre o quadro de anotações (rascunho, confirmação, desfazer, limpar), o
crescimento de cada forma, a geometria das formas prontas, o plano de desenho contra uma
tela de mentira, a transformação para os pixels do recorte, a escolha da captura (com
fallback para a original), os atalhos e o despacho deles, a paleta, o CSS gerado, o catálogo
de tradução, a pilha de desfazer e o ciclo das features. Tudo sem GNOME. Arquivo novo segue
`<assunto>.unit.test.ts`.

## Shell headless

`dev/headless/` sobe um GNOME Shell 51 isolado (D-Bus, dconf, dados, `HOME` e socket
Wayland próprios) com o `dist/` da extensão e uma extensão de apoio que liga o
`unsafe_mode` (para `Eval` e `Screenshot` pelo D-Bus).

```bash
bun run build
dev/headless/start.sh
dev/headless/eval.sh "Main.screenshotUI.open().catch(logError); 'ok'"
dev/headless/shot.sh /caminho/tela.png
dev/headless/stop.sh
```

- Para ver e mexer com o mouse: `dev/headless/devkit.sh` sobe o mesmo shell isolado numa
  janela (`mutter-devkit`) dentro da sessão real. Nesse modo o socket `sd-wl-0` fica no
  `XDG_RUNTIME_DIR` do host; para abrir um app lá dentro, rode com `SD_DEVKIT=1`,
  `source dev/headless/env.sh` e `WAYLAND_DISPLAY=sd-wl-0`.
- No `Eval` não há `Clutter`/`GLib` importados: use `imports.gi.Clutter`.
- Teclado e ponteiro de verdade: `global.stage.context.get_backend().get_default_seat()
  .create_virtual_device(...)`. O primeiro evento de um dispositivo recém-criado se perde;
  crie o dispositivo numa chamada e mande as teclas na seguinte.
- O destino de um clique é o ator sob o último movimento processado. Antes de clicar na
  alça da barra, mande dois ou três movimentos sobre ela com pausa; um movimento só seguido
  do clique entrega o clique ao seletor de área (`Clutter.PanGesture`).
- O headless não tem janelas: o botão Janela fica desabilitado. Para testar o modo, marque
  `Main.screenshotUI._windowButton.checked = true` direto.
- `enableExtension`/`disableExtension` são assíncronos: espere antes de conferir o estado.
- Os prints salvos vão para `~/.cache/sd-headless/home/Capturas de tela/`.

Resultado em 01/12/2026: estado `ACTIVE`; desenho por ponteiro virtual (seta) e por atalho
(`A`, `Ctrl+Z`); barra some nos modos Janela e Gravação; print salvo com o desenho nos modos
Seleção (recorte 1051x531, formas na posição certa) e Tela (1280x800); quatro ciclos de
desativar e reativar sem erro no log, e desativada a `ScreenshotUI` volta exatamente ao
original (sem atores extras, `_saveScreenshot` do protótipo).
