/**
 * main.js
 * Ponto de entrada da aplicação WebGL Natalina.
 */
import { NatalApp } from './core/NatalApp.js?v=20261211-realtree';

window.addEventListener('DOMContentLoaded', () => {
  if (typeof THREE === 'undefined') {
    const loading = document.getElementById('loading');
    if (loading) {
      loading.innerHTML = '<span>Erro ao carregar WebGL. Abra em um navegador moderno.</span>';
    }
    return;
  }

  const app = new NatalApp();
  app.start();
});
