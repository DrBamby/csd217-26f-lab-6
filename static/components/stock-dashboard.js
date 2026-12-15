import { LitElement, html, repeat } from 'https://cdn.jsdelivr.net/gh/lit/dist@3/all/lit-all.min.js';
import { stockGridCss } from './stock-grid.css.js';
import './stock-info.js';
import './watch-list.js';

export class StockDashboard extends LitElement {
    constructor() {
        super();
        this.stocks = [];   // list of { symbol, name }
        this.prices = {};   // latest price for each symbol, e.g. { AAPL: 123.45, ... }
        this.watchList = [];
    }
    static styles = [stockGridCss];
    static properties = {
        stocks: { type: Array },
        prices: { type: Object },
        watchList: { state: true }
    }
    connectedCallback() {
        super.connectedCallback();
        document.addEventListener('stock-update', this.onStockUpdate);
    }

    disconnectedCallback() {
        document.removeEventListener('stock-update', this.onStockUpdate);
        super.disconnectedCallback();
    }

    onStockUpdate = (e) => {
        const { stock, value } = e.detail;
        this.prices = { ...this.prices, [stock]: value };
    }

    onStarToggle(e) {
        const { symbol, starred } = e.detail;
        if (starred) {
            if (!this.watchList.includes(symbol)) {
                this.watchList = [...this.watchList, symbol];
            }
        } else {
            this.watchList = this.watchList.filter(s => s !== symbol);
        }
    }

    render() {
        return html`
        <div @star-toggle=${this.onStarToggle}>
            <watch-list
                .symbols=${this.watchList}
                .stocks=${this.stocks}
                .prices=${this.prices}
            ></watch-list>
            <section>
                <h2>All Stocks</h2>
                <div class="stock-grid">
                    ${repeat(this.stocks, s => s.symbol, s => html`
                        <stock-info
                            .name=${s.name}
                            .symbol=${s.symbol}
                            .currentValue=${this.prices[s.symbol]}
                            .starred=${this.watchList.includes(s.symbol)}
                        ></stock-info>
                    `)}
                </div>
            </section>
        </div>
        `;
    }
}
customElements.define('stock-dashboard', StockDashboard);
