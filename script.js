// =========================
// 1. BANCO DE DADOS (DEMO)
// =========================
const produtos = [
    { 
        nome: "Hambúrguer Gourmet",
        preco: 35.00,
        descricao: "Pão brioche, blend suculento 160g, cheddar e maionese artesanal.",
        imagem: "img/burguer-1.png",
        categoria: "hamburguer"
    },
    {
        nome: "Pizza Artesanal",
        preco: 55.00,
        descricao: "Massa de longa fermentação com ingredientes selecionados.",
        imagem: "img/pizza-calabresa.png",
        categoria: "pizza"
    },
    {
        nome: "Açaí na Tigela",
        preco: 28.00,
        descricao: "Açaí puro acompanhado de frutas frescas e complementos.",
        imagem: "img/taça-açai.jpg",
        categoria: "sorvete"
    },
    {
        nome: "Refrigerante Lata",
        preco: 6.00,
        descricao: "Bebida gelada para acompanhar sua refeição.",
        imagem: "img/coca-cola-lata.webp",
        categoria: "bebidas"
    }
];

let carrinho = [];
let total = 0;

// =========================
// 2. UTILITÁRIOS
// =========================
function formatarPreco(valor) {
    return `R$ ${valor.toFixed(2).replace('.', ',')}`;
}

// =========================
// 3. RENDERIZAÇÃO
// =========================
function renderizarProdutos() {
    const container = document.getElementById('lista-produtos');
    if (!container) return;

    container.innerHTML = '';

    produtos.forEach((produto, index) => {
        const card = document.createElement('div');
        card.className = `produto-card ${produto.categoria}`;
        card.style.animationDelay = `${index * 0.1}s`;

        card.innerHTML = `
            <img src="${produto.imagem}" class="produto-img" alt="${produto.nome}">
            <div class="produto-info">
                <div>
                    <h3 class="produto-nome">${produto.nome}</h3>
                    <p class="produto-desc">${produto.descricao}</p>
                </div>
                <div class="produto-footer">
                    <span class="produto-preco">${formatarPreco(produto.preco)}</span>
                    <button class="btn-add">+</button>
                </div>
            </div>
        `;

        const btnAdd = card.querySelector('.btn-add');
        btnAdd.addEventListener('click', (e) => {
            e.stopPropagation();
            alterarCarrinho(produto.nome, produto.preco, 'adicionar');
        });

        container.appendChild(card);
    });
}

// =========================
// 4. LÓGICA DO CARRINHO
// =========================
function alterarCarrinho(nome, preco, acao) {
    const itemIndex = carrinho.findIndex(item => item.nome === nome);

    if (acao === 'adicionar') {
        if (itemIndex > -1) {
            carrinho[itemIndex].quantidade++;
        } else {
            carrinho.push({ nome, preco, quantidade: 1 });
        }
        total += preco;
    } else if (acao === 'remover') {
        if (itemIndex > -1) {
            carrinho[itemIndex].quantidade--;
            total -= preco;
            if (carrinho[itemIndex].quantidade <= 0) {
                carrinho.splice(itemIndex, 1);
            }
        }
    }

    if (total < 0) total = 0;
    atualizarInterface();

    if (document.getElementById('modal-carrinho').style.display === 'flex') {
        renderizarResumo();
    }
}

function atualizarInterface() {
    const itensCount = document.getElementById('itens-carrinho');
    const totalText = document.getElementById('total-carrinho');
    const carrinhoBar = document.getElementById('carrinho-flutuante');

    const totalItens = carrinho.reduce((acc, item) => acc + item.quantidade, 0);

    itensCount.innerText = totalItens;
    totalText.innerText = formatarPreco(total);
    carrinhoBar.style.display = totalItens > 0 ? 'flex' : 'none';
}

// =========================
// 5. MODAL CONTROL
// =========================
function abrirModal() {
    document.getElementById('modal-carrinho').style.display = 'flex';
    renderizarResumo();
}

function fecharModal() {
    document.getElementById('modal-carrinho').style.display = 'none';
}

function renderizarResumo() {
    const listaArea = document.getElementById('lista-resumo');
    const totalModal = document.getElementById('total-modal');

    listaArea.innerHTML = '';

    if (carrinho.length === 0) {
        fecharModal();
        return;
    }

    carrinho.forEach(item => {
        const div = document.createElement('div');
        div.className = 'cart-item';
        div.style.display = 'flex';
        div.style.justifyContent = 'space-between';
        div.style.alignItems = 'center';
        div.style.marginBottom = '10px';

        div.innerHTML = `
            <div>
                <strong>${item.quantidade}x</strong> ${item.nome}<br>
                <small>${formatarPreco(item.preco * item.quantidade)}</small>
            </div>
            <button class="btn-remover" style="background:#ff4444; color:white; border:none; padding:5px 10px; border-radius:5px;">-</button>
        `;

        div.querySelector('.btn-remover').addEventListener('click', () => {
            alterarCarrinho(item.nome, item.preco, 'remover');
        });

        listaArea.appendChild(div);
    });

    totalModal.innerText = formatarPreco(total);
}

// =========================
// 6. WHATSAPP (VERSÃO HAMBURGUERIA)
// =========================
function enviarPedidoWhatsApp() {
    if (carrinho.length === 0) return;

    // COLOQUE O NÚMERO DO CLIENTE AQUI (Ex: 5568999999999)
    const numeroDono = "5568984044854"; 

    let mensagem = "🍔 *NOVO PEDIDO - CATÁLOGO DIGITAL*\n";
    mensagem += "------------------------------------------\n\n";

    carrinho.forEach(item => {
        mensagem += `*${item.quantidade}x* — *${item.nome}*\n`;
        mensagem += `   _Subtotal: ${formatarPreco(item.preco * item.quantidade)}_\n\n`;
    });

    mensagem += "------------------------------------------\n";
    mensagem += `💰 *VALOR DOS ITENS:* ${formatarPreco(total)}\n`;
    mensagem += `🛵 *ENTREGA:* A combinar\n\n`;
    
    mensagem += "📍 *DADOS PARA ENTREGA:*\n";
    mensagem += "• *Nome:* \n";
    mensagem += "• *Endereço:* \n";
    mensagem += "• *Ponto de Ref:* \n";
    mensagem += "• *Forma de Pagamento:* \n";

    const url = `https://wa.me/${numeroDono}?text=${encodeURIComponent(mensagem)}`;
    window.open(url, '_blank');
}

// =========================
// 7. FILTROS
// =========================
function filtrar(categoria) {
    const cards = document.querySelectorAll('.produto-card');
    const botoes = document.querySelectorAll('.categorias button');

    // Atualiza botões
    botoes.forEach(btn => {
        btn.classList.remove('active');
        if(btn.getAttribute('onclick').includes(categoria)) btn.classList.add('active');
    });

    // Filtra cards
    cards.forEach(card => {
        if (categoria === 'todos' || card.classList.contains(categoria)) {
            card.style.display = 'flex';
            card.style.animation = 'none';
            card.offsetHeight;
            card.style.animation = 'subirEntrada 0.5s ease-out forwards';
        } else {
            card.style.display = 'none';
        }
    });
}

// =========================
// 8. INICIALIZAÇÃO
// =========================
document.addEventListener('DOMContentLoaded', () => {
    renderizarProdutos();
});