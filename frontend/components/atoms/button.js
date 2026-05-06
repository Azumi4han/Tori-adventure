//  https://developer.mozilla.org/en-US/docs/Web/API/Web_components/Using_custom_elements
class ToriButton extends HTMLElement {
    connectedCallback() {
        if (this._rendered) return;
        this._rendered = true;
        const label = this.textContent.trim();
        this.innerHTML = `<button type="button">${label}</button>`;
        this.querySelector('button').addEventListener('click', () => {
            this.dispatchEvent(new CustomEvent('press', { bubbles: true }));
        });
    }
}

customElements.define('tori-button', ToriButton);
