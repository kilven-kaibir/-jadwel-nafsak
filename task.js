
let input = document.getElementById("input");
let button = document.getElementById("button");
let message = document.getElementById("message");
let span = document.getElementById("span");
let tasklist = document.getElementById("tasklist");

let save = document.getElementById("save");

let editModal = document.getElementById("editModal");
let editInput = document.getElementById("editInput");
let cancelEdit = document.getElementById("cancelEdit");
let saveEdit = document.getElementById("saveEdit");
let clearAll = document.getElementById("clearAll");

let messageTimer;

function showMessage(text, type = "success") {

    clearTimeout(messageTimer);

    message.textContent = text;
    message.className = "show " + type;

messageTimer = setTimeout(function() {
    message.className = "";
}, 3000);
}

let currentTask = null;

let count = 0;


function saveTasks() {
    try {
        let tasks = [];

        tasklist.querySelectorAll("li").forEach(function(li) {
            tasks.push({
                text: li.querySelector(".taskName").textContent,
                note: li.querySelector(".taskNote").value,
                done: li.classList.contains("done")
            });
        });

        localStorage.setItem("tasks", JSON.stringify(tasks));

        return true;

    } catch (error) {
        return false;
    }
}


function createTask(taskData) {

    let li = document.createElement("li");

    let noteSpan = document.createElement("span");
    noteSpan.classList.add("taskName");
    noteSpan.textContent = taskData.text;

    let noteInput = document.createElement("input");
    noteInput.type = "text";
    noteInput.placeholder = "ملاحظاتك";
    noteInput.classList.add("taskNote");
    noteInput.value = taskData.note || "";

    let editBTN = document.createElement("button");
    editBTN.textContent = "تعديل الاسم";

    let delBTN = document.createElement("button");
    delBTN.textContent = "حذف المهمة";

    li.appendChild(noteSpan);
    li.appendChild(noteInput);
    li.appendChild(editBTN);
    li.appendChild(delBTN);


    if (taskData.done) {
        li.classList.add("done");
    }


    li.addEventListener("click", function(event) {

        if (event.target.closest("button, input")) {
            return;
        }

        li.classList.toggle("done");
        saveTasks();
    });


    noteInput.addEventListener("input", function() {
        saveTasks();
    });


    delBTN.addEventListener("click", function(event) {
        event.stopPropagation();

        li.remove();

        count--;
        span.textContent = count;

if (saveTasks()) {
    showMessage("تم حذف المهمة");
} else {
    showMessage("تعذر حفظ البيانات", "error");
}
});
    editBTN.addEventListener("click", function(event) {
        event.stopPropagation();

        currentTask = noteSpan;

        editInput.value = noteSpan.textContent;

        editModal.style.display = "flex";
    });

    tasklist.appendChild(li);

    count++;
    span.textContent = count;
}



button.addEventListener("click", function() {

    let tasktext = input.value.trim();

    if (tasktext === "") {
        showMessage("الرجاء إدخال مهمة", "error");
        return;
    }

    createTask({
        text: tasktext,
        note: "",
        done: false
    });

    input.value = "";

    if (saveTasks()) {
        showMessage("تمت الإضافة بنجاح");    } else {
            showMessage("تعذر حفظ البيانات", "error");    }
});



saveEdit.addEventListener("click", function() {

    let newName = editInput.value.trim();

    if (currentTask !== null && newName !== "") {

        currentTask.textContent = newName;

        editModal.style.display = "none";

        currentTask = null;

        if (saveTasks()) {
            showMessage("تم التعديل");        } else{
            showMessage("تعذر حفظ البيانات", "error");        }
    }
});



cancelEdit.addEventListener("click", function() {

    editModal.style.display = "none";

    currentTask = null;
});



save.addEventListener("click", function() {

    if (saveTasks()) {
        showMessage("تم حفظ تقدمك بنجاح");    } else {
            showMessage("تعذر حفظ البيانات", "error");    }
});



function loadTasks() {

    try {
        let savedTasks = localStorage.getItem("tasks");

        if (savedTasks !== null) {

            let tasks = JSON.parse(savedTasks);

            if (Array.isArray(tasks)) {

                tasks.forEach(function(task) {

                    if (
                        task &&
                        typeof task.text === "string" &&
                        typeof task.note === "string" &&
                        typeof task.done === "boolean"
                    ) {
                        createTask(task);
                    }

                });

            }
        }

    } catch (error) {
        showMessage("تعذر استرجاع البيانات المحفوظة", "error");    }
}

loadTasks();


clearAll.addEventListener("click", function() {

    if (count === 0) {
        showMessage("لا توجد مهام لحذفها", "error");
        return;
    }

    let confirmDelete = confirm(
        "هل أنت متأكد أنك تريد حذف جميع المهام؟"
    );

    if (confirmDelete) {

        tasklist.innerHTML = "";

        count = 0;
        span.textContent = count;

        if (saveTasks()) {
            showMessage("تم حذف جميع المهام بنجاح");
        } else {
            showMessage("تعذر حفظ التغييرات", "error");
        }
    }
});