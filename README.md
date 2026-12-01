<img src="assets/icon.svg" width="96" align="right" alt="">

# Screenshot Draw

Extensão do GNOME Shell 51 que deixa desenhar na tela de captura (Print Screen) antes de
tirar o print. O desenho sai gravado na imagem salva em `~/Imagens/Capturas de tela` e na
cópia da área de transferência, do mesmo jeito que o print normal.

![Tela de captura com desenhos e a barra arrastada para o rodapé](doc/screenshot.png)

O print salvo, com o desenho gravado:

![Print salvo com as marcações](doc/captura-salva.png)

Ao abrir a tela de captura aparece uma barra no topo com:

- **Ferramentas**: seleção de área (o comportamento original), caneta, marca-texto, linha,
  seta, retângulo, elipse e triângulo.
- **Preencher formas**: retângulo, elipse e triângulo saem sólidos (bom para tampar dado
  sensível).
- **Cores**: vermelho, laranja, amarelo, verde, azul, roxo, branco e preto.
- **Espessuras**: fina, média e grossa.
- **Desfazer** e **Limpar desenho** (limpar também se desfaz).

A barra se move: segure a alça na ponta esquerda e arraste para qualquer lugar do monitor.
Ela fica onde você deixou nas próximas aberturas e volta ao topo quando os monitores mudam.

O desenho vale nos modos **Seleção** e **Tela**. No modo **Janela** e na gravação de tela a
barra some e a captura segue o caminho original do GNOME. Fechar a tela de captura apaga o
desenho.

## Atalhos

| Tecla | Ação |
| --- | --- |
| `X` | Seleção de área |
| `D` | Caneta |
| `H` | Marca-texto |
| `L` | Linha |
| `A` | Seta |
| `R` | Retângulo |
| `E` | Elipse |
| `T` | Triângulo |
| `F` | Liga e desliga o preenchimento |
| `Ctrl+Z` | Desfazer |

Os atalhos da própria tela de captura (`S`, `C`, `W`, `V`, `P`, `Enter`, `Espaço`, setas)
continuam funcionando.

## Instalar a partir do código

Requisitos: [Bun](https://bun.sh), `msgfmt` (gettext) e GNOME Shell 51.

```bash
bun install
bun run install:local    # build + cópia para ~/.local/share/gnome-shell/extensions
```

No Wayland o Shell só carrega extensão nova depois de sair e entrar na sessão. Depois:

```bash
gnome-extensions enable screenshot-draw@mateusseiboth.github.io
```

`bun run pack` gera o zip para o extensions.gnome.org. O ícone da página da extensão vai
por upload no formulário de envio: `assets/icon-128.png` (fonte em `assets/icon.svg`).

## Desenvolvimento

```bash
bun run format:check && bun run lint && bun run typecheck && bun test
```

- Arquitetura: [`doc/arquitetura.md`](doc/arquitetura.md).
- Testes e shell headless: [`doc/testes.md`](doc/testes.md).

## Licença

GPL-2.0-or-later.
