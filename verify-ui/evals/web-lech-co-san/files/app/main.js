const formatPrice = (value) => `${value.toLocaleString('vi-VN')} đ`;

const orders = await fetch('/orders.json').then((response) => response.json());

document.querySelector('#order-count').textContent = `${orders.length} đơn đang xử lý`;

const rows = orders.map((order) => {
  const row = document.createElement('div');
  row.className = 'row';
  for (const value of [order.code, order.customer, order.status, formatPrice(order.total)]) {
    const cell = document.createElement('span');
    cell.textContent = value;
    row.append(cell);
  }
  return row;
});
document.querySelector('#order-rows').append(...rows);
