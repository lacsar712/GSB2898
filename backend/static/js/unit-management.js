const UnitManagement = {
    units: [],

    init: function () {
        this.bindEvents();
        this.loadUnits();
    },

    bindEvents: function () {
        const form = document.getElementById('unit-form');
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleCreate();
        });
    },

    loadUnits: function () {
        UI.showLoader();
        fetch('/api/units/', {
            method: 'GET',
            headers: {
                'X-Requested-With': 'XMLHttpRequest'
            },
            credentials: 'same-origin'
        })
            .then(response => response.json())
            .then(result => {
                UI.hideLoader();
                if (result.success) {
                    this.units = result.data;
                    this.renderTable();
                } else {
                    UI.toast(result.message || '加载失败', 'error');
                }
            })
            .catch(error => {
                UI.hideLoader();
                UI.toast('网络错误，请稍后重试', 'error');
                console.error('Load units error:', error);
            });
    },

    renderTable: function () {
        const tbody = document.getElementById('unit-tbody');
        const countEl = document.getElementById('unit-count');

        countEl.textContent = `共 ${this.units.length} 条`;

        if (this.units.length === 0) {
            tbody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="4">
                        <div class="empty-state">
                            <i class="bi bi-inbox"></i>
                            <p>暂无单位数据</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = this.units.map((unit, index) => `
            <tr data-id="${unit.id}">
                <td class="index-cell">${String(index + 1).padStart(2, '0')}</td>
                <td class="unit-name-cell">${this.escapeHtml(unit.name)}</td>
                <td>${unit.created_at}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action btn-danger" onclick="UnitManagement.handleDelete(${unit.id}, '${this.escapeHtml(unit.name)}')">
                            <i class="bi bi-trash"></i> 删除
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    },

    handleCreate: function () {
        const input = document.getElementById('unit-name');
        const name = input.value.trim();

        if (!name) {
            UI.toast('请输入单位名称', 'error');
            input.focus();
            return;
        }

        UI.showLoader();
        fetch('/api/units/create/', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRFToken': this.getCsrfToken()
            },
            credentials: 'same-origin',
            body: JSON.stringify({ name: name })
        })
            .then(response => response.json())
            .then(result => {
                UI.hideLoader();
                if (result.success) {
                    UI.toast(result.message || '添加成功', 'success');
                    input.value = '';
                    this.units.unshift(result.data);
                    this.renderTable();
                } else {
                    UI.toast(result.message || '添加失败', 'error');
                }
            })
            .catch(error => {
                UI.hideLoader();
                UI.toast('网络错误，请稍后重试', 'error');
                console.error('Create unit error:', error);
            });
    },

    handleDelete: function (id, name) {
        UI.confirm(
            '确认删除',
            `确定要删除单位「${name}」吗？此操作不可恢复。`,
            () => {
                this.doDelete(id);
            }
        );
    },

    doDelete: function (id) {
        UI.showLoader();
        fetch(`/api/units/${id}/delete/`, {
            method: 'DELETE',
            headers: {
                'X-Requested-With': 'XMLHttpRequest',
                'X-CSRFToken': this.getCsrfToken()
            },
            credentials: 'same-origin'
        })
            .then(response => response.json())
            .then(result => {
                UI.hideLoader();
                if (result.success) {
                    UI.toast(result.message || '删除成功', 'success');
                    this.units = this.units.filter(u => u.id !== id);
                    this.renderTable();
                } else {
                    UI.toast(result.message || '删除失败', 'error');
                }
            })
            .catch(error => {
                UI.hideLoader();
                UI.toast('网络错误，请稍后重试', 'error');
                console.error('Delete unit error:', error);
            });
    },

    getCsrfToken: function () {
        const cookies = document.cookie.split(';');
        for (let cookie of cookies) {
            cookie = cookie.trim();
            if (cookie.startsWith('csrftoken=')) {
                return cookie.substring('csrftoken='.length, cookie.length);
            }
        }
        return '';
    },

    escapeHtml: function (text) {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(text));
        return div.innerHTML;
    }
};

document.addEventListener('DOMContentLoaded', function () {
    UnitManagement.init();
});
