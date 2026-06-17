function getCsrfToken() {
    return document.querySelector('[name=csrfmiddlewaretoken]').value;
}

function loadUnits() {
    UI.showLoader();
    fetch('/api/units/', {
        method: 'GET',
        headers: {
            'X-CSRFToken': getCsrfToken()
        }
    })
        .then(response => response.json())
        .then(data => {
            UI.hideLoader();
            if (data.success) {
                renderUnits(data.data);
            } else {
                UI.toast(data.message || '加载单位列表失败', 'error');
            }
        })
        .catch(error => {
            UI.hideLoader();
            UI.toast('网络连接异常', 'error');
            console.error('Error:', error);
        });
}

function renderUnits(units) {
    const tbody = document.getElementById('unit-table-body');

    if (!units || units.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="4">
                    <div class="empty-state">
                        <i class="bi bi-inbox"></i>
                        暂无单位数据，请添加单位
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = units.map(unit => `
        <tr data-id="${unit.id}">
            <td><span class="unit-id">#${unit.id}</span></td>
            <td>${escapeHtml(unit.name)}</td>
            <td>${unit.created_at}</td>
            <td>
                <div class="action-btns">
                    <button class="btn-icon" onclick="deleteUnit(${unit.id}, '${escapeHtml(unit.name)}')">
                        <i class="bi bi-trash"></i> 删除
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function createUnit(event) {
    event.preventDefault();

    const nameInput = document.getElementById('unit-name');
    const name = nameInput.value.trim();

    if (!name) {
        UI.toast('单位名称不能为空', 'error');
        return;
    }

    UI.showLoader();

    fetch('/api/units/create/', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'X-CSRFToken': getCsrfToken()
        },
        body: JSON.stringify({ name: name })
    })
        .then(response => response.json())
        .then(data => {
            UI.hideLoader();
            if (data.success) {
                UI.toast(data.message || '单位创建成功');
                nameInput.value = '';
                loadUnits();
            } else {
                UI.toast(data.message || '创建失败', 'error');
            }
        })
        .catch(error => {
            UI.hideLoader();
            UI.toast('网络连接异常', 'error');
            console.error('Error:', error);
        });
}

function deleteUnit(unitId, unitName) {
    UI.confirm(
        '删除单位',
        `确定要删除单位「${unitName}」吗？此操作不可撤销。`,
        () => {
            UI.showLoader();
            fetch(`/api/units/${unitId}/delete/`, {
                method: 'DELETE',
                headers: {
                    'X-CSRFToken': getCsrfToken()
                }
            })
                .then(response => response.json())
                .then(data => {
                    UI.hideLoader();
                    if (data.success) {
                        UI.toast(data.message || '删除成功');
                        loadUnits();
                    } else {
                        UI.toast(data.message || '删除失败', 'error');
                    }
                })
                .catch(error => {
                    UI.hideLoader();
                    UI.toast('网络连接异常', 'error');
                    console.error('Error:', error);
                });
        }
    );
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.appendChild(document.createTextNode(text));
    return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', function () {
    loadUnits();
});
