# pdf-sem-senha

Telinha em React pra soltar a senha de um PDF, tudo rodando no navegador (via `pdf-lib`, carregado da CDN).

## Estrutura

```
pdf-sem-senha/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── main.jsx              # ponto de entrada
    ├── App.jsx                # orquestra o estado e junta os componentes
    ├── styles.css             # design tokens, layout, animações
    ├── hooks/
    │   └── usePdfLib.js       # carrega o pdf-lib via <script> dinâmico
    ├── components/
    │   ├── StatusBadge.jsx    # o cadeado que muda de estado (idle/processing/success/error)
    │   ├── Dropzone.jsx       # escolher/arrastar o arquivo
    │   ├── PasswordField.jsx  # campo de senha com show/hide
    │   ├── SuccessPanel.jsx   # botão de download
    │   └── ErrorBox.jsx       # mensagem de erro
    └── utils/
        └── formatBytes.js     # formata o tamanho do arquivo
```

## Rodar local

```bash
npm install
npm run dev
```

O `pdf-lib` remove bem a proteção de PDFs que só restringem edição/impressão (sem senha de abertura) —
é o caso mais comum de "PDF protegido". Para PDFs com senha de abertura de verdade (criptografia real
no conteúdo), o navegador sozinho não descriptografa; nesse caso a tela mostra uma mensagem de erro em
vez de gerar um arquivo corrompido.
