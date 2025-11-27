Guia rápido para gerar o instalador do PsicoCare (Windows)

O objetivo: criar um `release` contendo o executável do backend (API) e arquivos necessários, e um script Inno Setup (`.iss`) pronto para compilar o instalador `.exe`.

Passos resumidos:

1. Abra PowerShell como administrador.
2. Execute o script que prepara o release:

```powershell
cd "c:\Users\victo\OneDrive\Área de Trabalho\PsicocareFuncionado-main"
.\installer\build_release.ps1
```

O script faz:
- Instala dependências do backend (`PsicoCare-API-main`) com `npm ci`.
- Instala `pkg` globalmente se necessário.
- Gera `psicocare-api.exe` usando `pkg` (Node + app empacotados).
- Copia arquivos úteis (`.env.example`, `schema.sql`) para `installer\\release`.

3. Abra o Inno Setup Compiler (ou Inno `ISCC.exe`) e abra `installer\PsicoCareInstaller.iss`.
4. Compile o script no Inno para gerar o instalador `PsicoCareInstaller.exe`.

Observações importantes:
- O frontend neste repositório usa Expo (aplicativo móvel / web). Não inclui um build desktop pronto aqui.
- O instalador gerado pelo script instala a API empacotada como `psicocare-api.exe` e cria atalhos.
- Se quiser empacotar também o frontend como site estático, execute a exportação do Expo web (se aplicável) manualmente e coloque os arquivos em `installer\\release\\frontend` antes de rodar o Inno.

Problemas comuns:
- `pkg` pode reclamar de módulos nativos ou dinamicamente requeridos; se ocorrer, será preciso ajustar inclusões no `package.json` ou fornecer arquivos adicionais.
- Se seu backend usa conexões externas (MySQL), configure o `.env` depois da instalação.

Se quiser, eu gero também um pequeno `bat`/serviço para rodar automaticamente o `psicocare-api.exe` como serviço do Windows — me diga se deseja isso.
