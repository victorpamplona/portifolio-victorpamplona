# VX Creative

[Portfólio da agência](https://vxcreative.vercel.app/) em HTML, CSS e JavaScript. Para testar os módulos localmente, execute `python -m http.server 8000` na raiz e abra [localhost:8000](http://localhost:8000/). Não há etapa de compilação.

## Onde editar

| Área | Arquivos |
| --- | --- |
| Página inicial | `index.html`, `assets/css/studio.css` |
| Seis estudos de caso | Páginas HTML listadas em `sitemap.xml`, `assets/css/cases.css` |
| Cores, tipografia, cabeçalho e menu | `assets/css/style.css` |
| Menu, rolagem suave e efeitos dos cases | `assets/js/script.js` |
| Entrada do título, etapas, FAQ e navegação da home | `assets/js/studio-motion.js` |
| Galeria e botão flutuante | `assets/js/project-rail.js` |
| Monograma animado | `assets/js/studio-hero.js` e `assets/js/portfolio-shader.js` |

A home importa o módulo compartilhado por meio de `studio-motion.js`. Os cases carregam o módulo compartilhado diretamente. Os links de contato ficam no HTML de cada página, incluindo a mensagem específica de cada botão de WhatsApp.

## Antes de publicar

- Confira as âncoras da home e os links de retorno dos cases.
- Teste o menu com teclado e toque, o FAQ e a galeria em telas pequenas e grandes.
- Confira o conteúdo com movimento reduzido e com os scripts externos indisponíveis.
- Ao adicionar um projeto, atualize o mapa do site, as imagens responsivas e os metadados da página.
