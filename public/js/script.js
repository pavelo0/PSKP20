function deleteContact(contactId) {
    const form = document.createElement('form');
    form.method = 'POST';
    form.action = '/Delete';
    
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'id';
    input.value = contactId;
    
    form.appendChild(input);
    document.body.appendChild(form);
    form.submit();
}

document.addEventListener('DOMContentLoaded', function() {
    const editName = document.getElementById('editName');
    const editPhone = document.getElementById('editPhone');
    const deleteBtn = document.getElementById('deleteBtn');
    
    if (editName && editPhone && deleteBtn) {
        const originalName = editName.value;
        const originalPhone = editPhone.value;
        
        function checkInputChange() {
            const nameChanged = editName.value !== originalName;
            const phoneChanged = editPhone.value !== originalPhone;
            
            if (nameChanged || phoneChanged) {
                deleteBtn.disabled = true;
            } else {
                deleteBtn.disabled = false;
            }
        }
        
        editName.addEventListener('input', checkInputChange);
        editPhone.addEventListener('input', checkInputChange);
    }
});
