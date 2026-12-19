# AL Latarias — site final

Site estático, sem build e sem dependências. Para rodar local:

```bash
cd final
python3 -m http.server 4173
# abra http://127.0.0.1:4173
```

## Quando o Paulo enviar os dados

- **Domínio:** troque `SEU-DOMINIO.com.br` pelo domínio real em `index.html`, `robots.txt` e `sitemap.xml` (buscar e substituir).
- **Logo oficial:** troque `favicon.svg` e o bloco `.marca` (topo) e `.rodape-marca` (rodapé) no `index.html` pela imagem da logo. Se quiser, gere uma nova `og-image.jpg` (1200×630) com a logo.
- **Foto da loja:** no `index.html`, troque o painel `.hero-painel` por `<img class="hero-painel" src="foto-loja.jpg" alt="Loja AL Latarias em Divinópolis/MG">` (comentário no código marca o lugar).
- **Endereço completo:** adicione rua/número/bairro/CEP no rodapé (comentário "ENDEREÇO" no código) e `streetAddress`/`postalCode` no schema `AutoPartsStore` no topo do `index.html`.

## Conteúdo

Só informações confirmadas pela loja: peças novas paralelas/originais e usadas, todas as marcas, encomenda sob pedido, garantia de 90 dias, cartão/Pix/dinheiro (sem cheque), entrega grátis em Divinópolis + frete cortesia nas 9 cidades da região, seg–sex 08h–18h sem fechar para almoço, WhatsApp (37) 99137-9646.
