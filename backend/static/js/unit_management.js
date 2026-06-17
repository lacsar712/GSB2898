(function () {
    const API_LIST_URL = '/api/units/';
    const API_CREATE_URL = '/api/units/create/';
    const API_DELETE_URL = '/api/units/{id}/delete/';

    const unitForm = document.getElementById('unit-form');
    const unitNameInput = document.getElementById('unit-name');
    const unitTbody = document.getElementById('unit-tbody');
    const unitCount = document.getElementById('unit-count');

    function getCsrfToken() {
        const cookies = document.cookie.split(';');
        for (let i = 0; i < cookies.length; i++) {
            const cookie = cookies[i].trim();
            if (cookie.startsWith('csrftoken=')) {
                return cookie.substring('csrftoken='.length, cookie.length);
            }
        }
        return '';
    }

    function loadUnits() {
        UI.showLoader();
        fetch(API_LIST_URL, {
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
                    renderUnits(result.data);
                } else {
                    UI.toast(result.message || '加载单位列表失败', 'error');
                }
            })
            .catch(error => {
                UI.hideLoader();
                UI.toast('网络错误，请稍后重试', 'error');
                console.error('Load units error:', error);
            });
    }

    function renderUnits(units) {
        unitCount.textContent = `共 ${units.length} 条记录`;

        if (units.length === 0) {
            unitTbody.innerHTML = `
                <tr class="empty-row">
                    <td colspan="4">
                        <div class="empty-state">
                            <i class="bi bi-inbox"></i>
                            <p>暂无单位数据，请添加单位</p>
                        </div>
                    </td>
                </tr>
            `;
            return;
        }

        let html = '';
        units.forEach((unit, index) => {
            html += `
                <tr data-id="${unit.id}">
                    <td>${index + 1}</td>
                    <td class="unit-name-cell">${escapeHtml(unit.name)}</td>
                    <td class="unit-time-cell">${unit.created_at}</td>
                    <td class="unit-action-cell">
                        <button class="btn-delete" data-id="${unit.id}" data-name="${escapeHtml(unit.name)}">
                            <i class="bi bi-trash"></i> 删除
                        </button>
                    </td>
                </tr>
            `;
        });
        unitTbody.innerHTML = html;

        unitTbody.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', function () {
                const id = this.getAttribute('data-id');
                const name = this.getAttribute('data-name');
                handleDelete(id, name);
            });
        });
    }

    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    function handleCreate(e) {
        e.preventDefault();

        const name = unitNameInput.value.trim();
        if (!name) {
            UI.toast('请输入单位名称', 'error');
            return;
        }

        UI.showLoader();
        fetch(API_CREATE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRFToken': getCsrfToken(),
                'X-Requested-With': 'XMLHttpRequest'
            },
            credentials: 'same-origin',
            body: JSON.stringify({ name: name })
        })
            .then(response => response.json())
            .then(result => {
                UI.hideLoader();
                if (result.success) {
                    UI.toast(result.message || '单位创建成功', 'success');
                    unitNameInput.value = '';
                    loadUnits();
                } else {
                    UI.toast(result.message || '创建单位失败', 'error');
                }
            })
            .catch(error => {
                UI.hideLoader();
                UI.toast('网络错误，请稍后重试', 'error');
                console.error('Create unit error:', error);
            });
    }

    function handleDelete(id, name) {
        UI.confirm(
            '确认删除',
            `确定要删除单位「${name}」吗？此操作不可恢复。`,
            function () {
                UI.showLoader();
                const url = API_DELETE_URL.replace('{id}', id);
                fetch(url, {
                    method: 'DELETE',
                    headers: {
                        'X-CSRFToken': getCsrfToken(),
                        'X-Requested-With': 'XMLHttpRequest'
                    },
                    credentials: 'same-origin'
                })
                    .then(response => response.json())
                    .then(result => {
                        UI.hideLoader();
                        if (result.success) {
                            UI.toast(result.message || '单位删除成功', 'success');
                            loadUnits();
                        } else {
                            UI.toast(result.message || '删除单位失败', 'error');
                        }
                    })
                    .catch(error => {
                        UI.hideLoader();
                        UI.toast('网络错误，请稍后重试', 'error');
                        console.error('Delete unit error:', error);
                    });
            }
        );
    }

    function init() {
        unitForm.addEventListener('submit', handleCreate);
        loadUnits();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
