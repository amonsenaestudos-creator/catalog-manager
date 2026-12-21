# Integração com ORBE (Projeto-Padr-o)

Este repositório e [Projeto-Padr-o](https://github.com/amonsenaestudos-creator/Projeto-Padr-o) são aplicações complementares, não dois diretórios de uma mesma aplicação:

- **Catalog Manager** organiza fichas, conversas, fotos, lembretes e relações do catálogo.
- **ORBE** organiza rotina, tarefas, estudos, hábitos, projetos e conhecimento pessoal.

## Decisão de integração

A integração deve acontecer por **fluxos explícitos e portáveis**, não pela cópia indiscriminada de código ou pela mistura dos bancos locais. Os projetos têm modelos de dados, versões de React/Vite e estruturas de armazenamento diferentes. Copiar componentes ou compartilhar `localStorage` diretamente cria acoplamento, colisões de chaves e risco de perda de dados.

Em particular, imagens, notas e fichas do Catalog Manager podem ser altamente pessoais. Nenhum dado é enviado ao ORBE, a um servidor ou a um serviço externo por esta integração. A pessoa deve escolher quando exportar, importar ou abrir um dos aplicativos.

## Pontos de contato atuais

- Ambos são aplicações locais, em português, com foco em uso privado e disponibilidade offline.
- O Catalog Manager já possui lembretes e agenda para acompanhar acontecimentos associados às fichas; o ORBE oferece uma agenda e planejamento geral.
- O formato de backup de cada aplicativo permanece próprio. Não importar um backup de um projeto como se fosse o formato do outro.

## Caminho recomendado para interoperabilidade

1. **Links profundos opcionais** entre os aplicativos, sem parâmetros com nomes, notas ou outros dados pessoais na URL.
2. **Exportação/importação mediada pela pessoa** em um formato documentado e versionado (por exemplo, ICS para eventos), com prévia, validação, deduplicação e confirmação antes de gravar.
3. **Adaptadores isolados** para cada formato, sem dependência do código interno do outro aplicativo.
4. **Testes de privacidade e migração**: dados não saem do dispositivo; arquivos inválidos não alteram o estado; importação repetida não duplica entradas.

## Origem consultada

O repositório ORBE foi consultado em 2026-12-21 (HEAD `1a456349`, versão `2.3.2`). A documentação extensa de funcionalidades está no README e em `docs/` do repositório de origem. Esta integração não incorpora arquivos executáveis do ORBE: mantém os produtos independentes e registra uma fronteira técnica segura para a evolução conjunta.
