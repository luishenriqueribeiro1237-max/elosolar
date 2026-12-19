# ELOSOLAR — Landing Page

Landing page de alta percepção para a ELOSOLAR, empresa de energia solar. Construída em HTML, CSS e JavaScript puro, combina identidade visual própria, ilustração autoral, fotos reais de instalações e uma experiência de rolagem editorial com animações, simulador de economia e conversão via WhatsApp.

## Visualizar

Não precisa de build ou instalação.

- Abra `index.html` diretamente no navegador; ou
- Rode um servidor local na pasta do projeto:

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Estrutura

```text
.
├── index.html                       # estrutura, conteúdo e metadados
├── styles.css                      # design system, responsividade e animações
├── script.js                       # interações, simulador, modal e formulário
├── assets/
│   ├── logo-mark.png               # símbolo da marca
│   ├── logo-elosolar.png           # logotipo completo original
│   ├── logo-solar.png              # versão alternativa recebida
│   ├── favicon.png
│   ├── hero-solar.svg              # ilustração autoral do hero
│   ├── obra-telha-metalica.jpg     # foto real — versão ampliada
│   ├── obra-telha-metalica-card.jpg
│   ├── obra-telha-ceramica.jpg
│   ├── obra-telha-ceramica-card.jpg
│   ├── obra-cobertura-residencial.jpg
│   ├── obra-cobertura-residencial-card.jpg
│   ├── grain.png                   # textura de grão
│   └── og-cover.jpg                # imagem de compartilhamento
├── preview/                        # capturas de referência (não usadas pelo site)
│   ├── desktop-home.png
│   ├── obras.png
│   ├── simulador.png
│   ├── mobile-home.png
│   └── mobile-menu.png
└── README.md
```

A ilustração do hero e a composição visual foram criadas especificamente para este projeto. As fotos da seção “Registros de obra” foram fornecidas pela ELOSOLAR. A marca e os logotipos pertencem ao cliente.

## O que está implementado

- Hero com tipografia editorial, ilustração em arco, cartões flutuantes e parallax suave com o mouse.
- Navegação fixa com estado de rolagem, progresso de leitura e link ativo.
- Menu mobile acessível com foco preso, fechamento por `Esc` e bloqueio do scroll.
- Animações de entrada acionadas por `IntersectionObserver`.
- Jornada de projeto com painel fixo que acompanha a etapa visível da rolagem.
- Simulador de economia regionalizado, com tarifa, iluminação pública, Fio B, custo de disponibilidade, consumo instantâneo e degradação.
- Seletor de tipo de ligação (monofásica, bifásica ou trifásica) que altera o mínimo faturável.
- Bento grid de benefícios com efeito de luz que segue o cursor.
- Seção “Registros de obra” com três fotos reais, rolagem horizontal no mobile e lightbox.
- Carrossel de depoimentos com setas, paginação e gesto de arrastar.
- Contadores animados na faixa de resultados.
- FAQ em acordeão, acessível por teclado, incluindo explicação sobre por que a conta não zera.
- Formulário validado que direciona o visitante ao WhatsApp com a mensagem já preenchida.
- WhatsApp, Instagram e CNPJ visíveis no site e nos dados estruturados.
- Política de privacidade e termos de uso em modal.
- Botão flutuante do WhatsApp, voltar ao topo e ano do copyright dinâmico.
- `prefers-reduced-motion` respeitado e navegação por teclado em todos os controles.
- Sem dependências externas, sem requisições de fontes ou bibliotecas em CDN.

## Contatos e dados configurados

| Canal | Valor |
| --- | --- |
| WhatsApp | (22) 99790-5129 — link `5522997905129` |
| Instagram | [@elosolar.01](https://www.instagram.com/elosolar.01/) |
| CNPJ | 47.449.628/0001-32 |

O número do WhatsApp fica centralizado em `CONFIG.whatsappNumber`, no início de `script.js`; todos os links com `data-whatsapp` e o envio do formulário usam essa configuração. Os textos visíveis e os `href` de fallback no HTML também exibem o número. Se trocar o número, atualize os dois lugares.

Os dados acima foram conferidos com os dados enviados. O e-mail que existia como placeholder foi removido das interfaces; o atendimento direto acontece por WhatsApp e Instagram.

## Simulador solar — premissas

As premissas ficam em `SETTINGS`, dentro de `initSimulator`, em `script.js`:

| Premissa | Valor usado |
| --- | --- |
| Tarifa com impostos | R$ 1,40/kWh |
| Iluminação pública (COSIP) | R$ 42,17/mês |
| Geração específica | 123 kWh/kWp/mês |
| Consumo instantâneo | 30% da geração (não passa pela rede) |
| Parcela do Fio B na tarifa | 28% |
| Fio B — sistemas novos | 60% em 2026, 75% em 2027, 90% em 2028, 100% em 2029+ |
| Custo de disponibilidade | 30 kWh (mono), 50 kWh (bi) ou 100 kWh (tri) |
| Degradação dos módulos | 0,5% ao ano |
| Custo estimado do sistema | R$ 4.200/kWp + R$ 1.500 de implantação |
| Horizonte | 25 anos, em valores de hoje, sem reajuste real de tarifa |

O que o cálculo faz:

1. Subtrai a iluminação pública da conta e chega ao consumo mensal pela tarifa de R$ 1,40/kWh.
2. Dimensiona o sistema para gerar o consumo acima do custo de disponibilidade.
3. No 1º ano, calcula a conta pós-solar com o custo de disponibilidade, a iluminação pública e o Fio B sobre a energia injetada (70% da geração, já que 30% é consumida na hora).
4. Ano a ano, aplica a transição do Fio B e a degradação dos módulos para calcular o payback e a economia acumulada em 25 anos.

**Não estão incluídos:** bandeiras tarifárias, Encargo Complementar de Recursos (ECR), reajuste real de tarifa, mudanças regulatórias, consumo alterado ao longo dos anos e custos de manutenção. A conta final depende da distribuidora e do projeto técnico.

Ao mudar tarifa, iluminação pública ou qualquer premissa, atualize também os textos visíveis da seção do simulador em `index.html`.

## Antes de publicar — checklist importante

### 1. Conteúdo ilustrativo e afirmações

- Os **depoimentos** e os indicadores de economia (como “até 86% no 1º ano”), garantia de 25 anos e prazos são conteúdo de demonstração. Substitua por dados reais ou valide com o jurídico antes de publicar.
- O percentual de até 86% foi calculado para o cenário de conta alta, ligação bifásica, regras de 2026 e sem reajuste; perfis menores ou trifásicos têm economia proporcional menor.
- Garantia de 25 anos normalmente se refere à performance dos módulos, e não ao sistema inteiro.
- Depoimentos reais exigem autorização de uso e devem refletir resultados reais.
- A tarifa de R$ 1,40/kWh e a iluminação pública de R$ 42,17 foram informadas para a Região dos Lagos/RJ. Confirme os valores com a fatura e a Enel Rio antes do go-live.

As fotos de **Registros de obra** são reais e já estão otimizadas em duas versões: card (4:5) e ampliada para o lightbox.

### 2. SEO e compartilhamento

- Substitua os caminhos relativos de `og:image` e `twitter:image` por URLs absolutas do domínio publicado.
- Adicione `canonical`, `og:url` e, se desejar, `robots.txt` e `sitemap.xml`.
- O JSON-LD em `index.html` já inclui telefone, CNPJ, Instagram e `contactPoint`. Se o FAQ visível mudar, atualize também o `FAQPage`.
- `og-cover.jpg` pode ser trocada por uma captura real do site quando houver domínio.

### 3. Formulário

O formulário funciona **sem backend**: valida os campos no navegador e abre o WhatsApp com a mensagem pronta. Se quiser receber os dados por e-mail, CRM ou planilha:

1. Crie um endpoint ou use um serviço de formulários.
2. Substitua o `window.open` do evento `submit` em `initContactForm` por um `fetch` para o endpoint.
3. Mantenha a política de privacidade atualizada conforme a LGPD.

## Personalização visual

O design system está no início de `styles.css`, em `:root`:

```css
--ink: #11150f;
--cream: #f4f0e7;
--sun: #eeab49;
--font-display: "Bahnschrift", ...;
--font-body: "Segoe UI Variable Text", ...;
```

As fontes usadas são do sistema operacional. Em Windows, a combinação inclui Bahnschrift, Segoe UI e Georgia. Se quiser consistência absoluta entre Mac, Windows e Android, coloque os arquivos da fonte em `assets/fonts` e crie um `@font-face`.

As fotos reais têm uma versão `-card.jpg` (recorte 4:5 usado na galeria) e uma versão ampliada sem sufixo, usada no lightbox. Para trocar uma foto, mantenha os mesmos nomes e proporções.

## Deploy

O site é estático. Pode ser publicado em Netlify, Vercel, Cloudflare Pages, GitHub Pages ou qualquer hospedagem compartilhada:

1. Envie todos os arquivos do projeto.
2. Garanta que `index.html` esteja na raiz.
3. Configure o domínio e HTTPS.
4. Revise os dados de contato, as fotos e a imagem social antes do go-live.

## Testes realizados

- Desktop em 1440px, 1024px e tablet em 768px.
- Mobile em 390px e 500px.
- Simulador com conta mínima, padrão, intermediária e máxima.
- Simulador com ligações monofásica, bifásica e trifásica.
- Conferência dos valores de conta pós-solar, payback e economia em 25 anos.
- FAQ, carrossel, menu mobile, lightbox de fotos e privacidade.
- Validação do formulário e geração do link de WhatsApp.
- Galeria de fotos em grade no desktop e rolagem com encaixe no mobile.
- Ausência de overflow horizontal nas larguras testadas.
- Verificação de IDs únicos, âncoras e arquivos locais.
- Respeito a `prefers-reduced-motion`.
