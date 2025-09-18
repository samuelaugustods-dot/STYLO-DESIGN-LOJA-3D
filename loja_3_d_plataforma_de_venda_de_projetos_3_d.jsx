/*
Loja3D — Starter full-stack (front + backend snippets) para vender projetos 3D de móveis planejados
Idioma: Português
Conteúdo:
  - App React + Tailwind (arquivo único para preview)
  - Instruções de setup e deploy
  - Snippets do backend (Node/Express) com endpoints essenciais (produtos, checkout, downloads seguros)
  - Esquema DB (MongoDB) e integrações (Stripe, Cloud storage)

O arquivo abaixo é um ponto de partida. Personalize modelos 3D (.glb/.gltf), imagens e textos.

Como usar (resumo rápido):
  1) Frontend: criar com Vite/React ou Next.js e adicionar Tailwind. O componente principal está neste arquivo.
  2) Backend: Node + Express + MongoDB + Stripe. Há exemplos de endpoints no bloco "BACKEND_SNIPPETS".
  3) Hospedagem: Frontend em Vercel / Netlify; Backend em Render / Railway / Heroku; armazenar arquivos GLB em S3 / DigitalOcean Spaces.
  4) Pagamento: Stripe Checkout (recomendado) -> gerar sessão no backend -> redirecionar cliente.
  5) Entrega: após pagamento, gerar link temporário (signed URL) ou área de downloads protegida.

--------------------------------------------------------------------------------
FRONTEND (React + Tailwind) — arquivo único de exemplo para começar.
--------------------------------------------------------------------------------
*/

import React, { useState, useEffect } from 'react';

// Exemplo simples: lista de produtos (mock). Em produção carregue via API (/api/products).
const MOCK_PRODUCTS = [
  {
    id: 'p1',
    title: 'Projeto Cozinha Planejada — Modelo Aurora',
    price: 249.00,
    short: 'Projeto 3D com planta, cortes e arquivos .glb/.fbx',
    thumbnail: 'https://images.unsplash.com/photo-1586201375761-83865001e3b6?w=1200&q=60',
    glb: '',
    files: ['kitchen-aurora.glb', 'kitchen-aurora.pdf'],
  },
  {
    id: 'p2',
    title: 'Projeto Guarda-Roupa Sob Medida — Linha Minimal',
    price: 179.00,
    short: 'Layouts, vistas e modelo 3D pronto para render/import.',
    thumbnail: 'https://images.unsplash.com/photo-1598300054545-8b4da5a6a3b2?w=1200&q=60',
    glb: '',
    files: ['closet-minimal.glb', 'closet-minimal.pdf'],
  },
];

export default function App() {
  const [products, setProducts] = useState(MOCK_PRODUCTS);
  const [cart, setCart] = useState([]);
  const [viewProduct, setViewProduct] = useState(null);
  const [loadingCheckout, setLoadingCheckout] = useState(false);

  // Em produção, buscar com useEffect('/api/products')
  useEffect(() => {
    // fetch('/api/products').then(r=>r.json()).then(setProducts)
  }, []);

  function addToCart(product) {
    setCart(prev => {
      const existing = prev.find(p => p.id === product.id);
      if (existing) return prev.map(p => p.id === product.id ? { ...p, qty: p.qty + 1 } : p);
      return [...prev, { ...product, qty: 1 }];
    });
  }

  function removeFromCart(id) {
    setCart(prev => prev.filter(p => p.id !== id));
  }

  function updateQty(id, qty) {
    setCart(prev => prev.map(p => p.id === id ? { ...p, qty } : p));
  }

  async function checkout() {
    // Fluxo recomendado: chamar backend (/api/checkout) que cria sessão Stripe e retorna url
    setLoadingCheckout(true);
    try {
      const resp = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items: cart.map(it => ({ id: it.id, qty: it.qty })) }),
      });
      const data = await resp.json();
      if (data.url) {
        window.location.href = data.url; // redireciona para Stripe Checkout
      } else {
        alert('Erro no checkout');
      }
    } catch (e) {
      console.error(e);
      alert('Erro no checkout');
    } finally {
      setLoadingCheckout(false);
    }
  }

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);

  return (
    <div className="min-h-screen bg-gray-50 p-6 font-sans">
      <header className="max-w-6xl mx-auto flex items-center justify-between mb-8">
        <h1 className="text-2xl font-bold">Loja3D — Projetos de Móveis Planejados</h1>
        <div className="flex items-center gap-4">
          <button className="px-4 py-2 rounded bg-indigo-600 text-white">Vender meu projeto</button>
          <div className="bg-white p-2 rounded shadow">Carrinho: {cart.length}</div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-6">
        <section className="md:col-span-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {products.map(p => (
              <article key={p.id} className="bg-white rounded shadow p-4">
                <img src={p.thumbnail} alt="thumb" className="w-full h-48 object-cover rounded mb-3" />
                <h2 className="font-semibold text-lg">{p.title}</h2>
                <p className="text-sm text-gray-600">{p.short}</p>
                <div className="mt-3 flex items-center justify-between">
                  <div className="text-xl font-bold">R$ {p.price.toFixed(2)}</div>
                  <div className="flex gap-2">
                    <button onClick={() => setViewProduct(p)} className="px-3 py-1 border rounded">Ver</button>
                    <button onClick={() => addToCart(p)} className="px-3 py-1 bg-green-600 text-white rounded">Comprar</button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <aside className="bg-white p-4 rounded shadow">
          <h3 className="font-semibold mb-2">Seu carrinho</h3>
          {cart.length === 0 ? (
            <p className="text-sm text-gray-500">Carrinho vazio</p>
          ) : (
            <div className="space-y-2">
              {cart.map(item => (
                <div key={item.id} className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{item.title}</div>
                    <div className="text-sm text-gray-600">R$ {item.price.toFixed(2)}</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input type="number" min={1} value={item.qty} onChange={e => updateQty(item.id, Number(e.target.value))} className="w-16 p-1 border rounded" />
                    <button onClick={() => removeFromCart(item.id)} className="text-sm text-red-600">Remover</button>
                  </div>
                </div>
              ))}
              <div className="pt-2 border-t">
                <div className="flex justify-between font-semibold">Total <span>R$ {total.toFixed(2)}</span></div>
                <button onClick={checkout} disabled={cart.length===0 || loadingCheckout} className="mt-3 w-full py-2 rounded bg-indigo-600 text-white">{loadingCheckout ? 'Processando...' : 'Finalizar compra'}</button>
              </div>
            </div>
          )}
        </aside>
      </main>

      {/* Product modal */}
      {viewProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-3xl rounded shadow p-4 relative">
            <button className="absolute right-3 top-3 text-gray-600" onClick={() => setViewProduct(null)}>Fechar</button>
            <h2 className="text-xl font-semibold mb-2">{viewProduct.title}</h2>
            <p className="text-gray-600 mb-3">{viewProduct.short}</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <img src={viewProduct.thumbnail} alt="thumb" className="w-full h-64 object-cover rounded" />

              <div>
                <div className="mb-2">Preço: <strong>R$ {viewProduct.price.toFixed(2)}</strong></div>
                <div className="mb-2">Arquivos incluídos:</div>
                <ul className="list-disc list-inside mb-4">
                  {viewProduct.files.map(f => <li key={f}>{f}</li>)}
                </ul>
                <div className="flex gap-2">
                  <button onClick={() => addToCart(viewProduct)} className="px-4 py-2 bg-green-600 text-white rounded">Adicionar ao carrinho</button>
                  <a href={`/product/${viewProduct.id}`} className="px-4 py-2 border rounded">Página do produto</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <footer className="max-w-6xl mx-auto mt-12 text-sm text-gray-500">© {new Date().getFullYear()} Loja3D • Plataforma de venda de projetos 3D para móveis planejados</footer>
    </div>
  );
}

/*
--------------------------------------------------------------------------------
BACKEND_SNIPPETS (Node/Express) — Exemplo rápido de endpoints essenciais
--------------------------------------------------------------------------------
// Instalar: npm i express stripe mongoose dotenv cors

// server.js
const express = require('express');
const Stripe = require('stripe');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const stripe = Stripe(process.env.STRIPE_SECRET_KEY);

// Modelo MongoDB (simplificado)
const ProductSchema = new mongoose.Schema({
  title: String,
  price: Number, // em reais (normalizar para centavos ao criar preço no Stripe)
  files: [String], // caminhos no storage
  thumbnail: String,
});
const Product = mongoose.model('Product', ProductSchema);

// GET /api/products
app.get('/api/products', async (req, res) => {
  const products = await Product.find().lean();
  res.json(products);
});

// POST /api/checkout
app.post('/api/checkout', async (req, res) => {
  const { items } = req.body; // [{id, qty}]
  const products = await Product.find({ _id: { $in: items.map(i=>i.id) } });

  // Criar line_items para Stripe
  const line_items = items.map(it => {
    const p = products.find(x => x._id.toString() === it.id);
    return {
      price_data: {
        currency: 'brl',
        product_data: { name: p.title },
        unit_amount: Math.round(p.price * 100),
      },
      quantity: it.qty,
    };
  });

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    line_items,
    mode: 'payment',
    success_url: process.env.SUCCESS_URL + '?session_id={CHECKOUT_SESSION_ID}',
    cancel_url: process.env.CANCEL_URL,
  });

  res.json({ url: session.url });
});

// Webhook para confirmar pagamento -> gerar link de download seguro / enviar e-mail
app.post('/webhook', express.raw({type: 'application/json'}), (req, res) => {
  // Verificar assinatura e processar evento.checkout.session.completed
});

mongoose.connect(process.env.MONGO_URI).then(() => {
  app.listen(process.env.PORT || 4000, () => console.log('Server up'));
});

--------------------------------------------------------------------------------
ENTREGA DE ARQUIVOS (boas práticas)
- Armazene arquivos .glb/.fbx/pdf em S3/Spaces/Cloud Storage
- Não exponha links públicos: gere signed URLs com validade curta (ex.: 1 hora)
- Ou entregue via área do usuário (login) com checagem de pagamento
- Para compras digitais sem conta: associe orderId -> arquivos, envie por e-mail com link protegido

--------------------------------------------------------------------------------
LICENCIAMENTO (sugestão)
- Venda do "direito de uso" do projeto: permitir execução em 1 imóvel/uma unidade
- Oferecer licença comercial (produção em série) como upgrade
- Incluir término de responsabilidade (disclaimer) sobre medidas finais e instalações

--------------------------------------------------------------------------------
SEO + MARKETING (rápido)
- Páginas de produto otimizadas (H1, descrições com palavras-chave: "projeto cozinha planejada 3D", "planta cozinha", etc.)
- Ex.: criar posts de antes/depois e estudos de caso com imagens e render
- Integração com Instagram/Behance/LinkedIn; mostrar modelos 3D em Sketchfab ou model-viewer

--------------------------------------------------------------------------------
PRÓXIMOS PASSOS (recomendados)
1) Quer que eu monte um design UI/UX (páginas: home, catálogo, produto, checkout, painel vendedor)?
2) Deseja que eu gere o código do backend completo (Express + endpoints + webhook Stripe + geração de URL assinada)?
3) Quer que eu personalize o frontend com o seu catálogo real (envie uma lista em CSV)?

Peça qualquer um dos itens acima que eu já crio o próximo artefato.
*/
