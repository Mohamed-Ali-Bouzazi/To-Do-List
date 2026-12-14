document.addEventListener("DOMContentLoaded", () => {
    const taskContainer = document.getElementById("TaskContainer");
    const titleElement = document.getElementById("header_title");
    const periodElement = document.getElementById("period");
    const remainingElement = document.getElementById("remaining");
    const addForm = document.getElementById("addForm");
    const textInput = document.getElementById("todo");
    const dateInput = document.getElementById("duedate");
    const searchInput = document.getElementById("search");
    const menuButton = document.getElementById("menuButton");
    const taskMenu = document.getElementById("taskMenu");
    const newPhotosButton = document.getElementById("newPhotos");
    const deleteAllButton = document.getElementById("deleteAll");
    const logoutLink = document.getElementById("logoutLink");
    const burgerIcon = document.getElementById("burgerIcon");
    const containerLeft = document.getElementById("containerLeft");

    let currentSection = "myDay";
    let searchQuery = "";

    const sectionLinks = { o1: "myDay", o2: "thisWeek", o3: "thisMonth", o4: "other" };

    const toDateString = (date) => {
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");
        return `${date.getFullYear()}-${month}-${day}`;
    };

    const today = () => toDateString(new Date());

    const format = (date, options) => date.toLocaleDateString("en-US", options);

    const daysFromToday = (days) => {
        const date = new Date();
        date.setDate(date.getDate() + days);
        return toDateString(date);
    };

    const isOverdue = (task) => !task.completed && task.date < today();

    const friendlyDate = (value) => {
        if (value === today()) return "Today";
        if (value === daysFromToday(1)) return "Tomorrow";
        if (value === daysFromToday(-1)) return "Yesterday";

        const [year, month, day] = value.split("-").map(Number);
        const options = { weekday: "short", month: "short", day: "numeric" };
        if (year !== new Date().getFullYear()) options.year = "numeric";
        return format(new Date(year, month - 1, day), options);
    };

    const currentWeek = () => {
        const now = new Date();
        const sunday = now.getDate() - now.getDay();
        return [
            new Date(now.getFullYear(), now.getMonth(), sunday),
            new Date(now.getFullYear(), now.getMonth(), sunday + 6),
        ];
    };

    const sections = {
        myDay: {
            title: "My day",
            includes: (task) => task.date === today() || isOverdue(task),
            period: () => format(new Date(), { weekday: "long", month: "long", day: "numeric" }),
            empty: "Nothing for today yet. Add a task below.",
        },
        thisWeek: {
            title: "This week",
            includes: ({ date }) => {
                const [start, end] = currentWeek().map(toDateString);
                return date >= start && date <= end;
            },
            period: () => currentWeek()
                .map((date) => format(date, { month: "short", day: "numeric" }))
                .join(" to "),
            empty: "Nothing this week yet. Add a task below.",
        },
        thisMonth: {
            title: "This month",
            includes: ({ date }) => date.startsWith(today().slice(0, 7)),
            period: () => format(new Date(), { month: "long", year: "numeric" }),
            empty: "Nothing this month yet. Add a task below.",
        },
        other: {
            title: "All tasks",
            includes: () => true,
            period: () => "",
            empty: "No tasks yet. Add your first one below.",
        },
    };

    const readTask = (key) => {
        try {
            const task = JSON.parse(localStorage.getItem(key));
            const isTask = task && String(task.id) === key &&
                typeof task.text === "string" && typeof task.date === "string";
            return isTask ? task : null;
        } catch {
            return null;
        }
    };

    const loadTasks = () =>
        Object.keys(localStorage)
            .map(readTask)
            .filter(Boolean)
            .sort((a, b) => a.date.localeCompare(b.date) || a.id - b.id);

    const saveTask = (task) => localStorage.setItem(task.id, JSON.stringify(task));

    const showTaskText = (card, task) => {
        card.querySelector(".task-text").textContent = task.text;
        card.querySelector("input[type=checkbox]").setAttribute("aria-label", `Done: ${task.text}`);
    };

    const showDueDate = (card, task) => {
        const label = card.querySelector(".date");
        const overdue = isOverdue(task);
        label.textContent = overdue ? `Overdue: ${friendlyDate(task.date)}` : friendlyDate(task.date);
        label.classList.toggle("overdue", overdue);
        label.classList.toggle("today", task.date === today());
    };

    const createCard = (task, index) => {
        const card = document.createElement("div");
        card.className = "card";
        card.dataset.taskId = task.id;
        card.style.animationDelay = `${Math.min(index * 40, 400)}ms`;
        card.innerHTML = `
            <input type="checkbox" name="task">
            <div class="marker">
                <button type="button" class="task-text" title="Edit task"></button>
                <button type="button" class="date" title="Change due date"></button>
                <input type="date" class="date-picker" tabindex="-1" aria-label="New due date">
            </div>
            <button type="button" class="delete" aria-label="Delete task"><i class="bx bx-trash-alt"></i></button>`;

        const checkbox = card.querySelector("input[type=checkbox]");
        checkbox.checked = task.completed;
        card.querySelector(".marker").classList.toggle("done", task.completed);
        card.querySelector(".date-picker").value = task.date;
        showTaskText(card, task);
        showDueDate(card, task);

        return card;
    };

    const createEmptyMessage = () => {
        const message = document.createElement("p");
        message.className = "empty";
        message.textContent = searchQuery
            ? `No tasks match "${searchQuery}". Clear the search to see your list.`
            : sections[currentSection].empty;
        return message;
    };

    const updateSummary = () => {
        const tasks = loadTasks();

        Object.entries(sectionLinks).forEach(([id, name]) => {
            const link = document.getElementById(id);
            const open = tasks.filter((task) => !task.completed && sections[name].includes(task));
            link.querySelector(".count").textContent = open.length || "";
            if (name === currentSection) {
                link.setAttribute("aria-current", "page");
            } else {
                link.removeAttribute("aria-current");
            }
        });

        const shown = tasks.filter((task) => sections[currentSection].includes(task));
        const left = shown.filter((task) => !task.completed).length;
        if (shown.length === 0 && !taskContainer.querySelector(".card")) {
            remainingElement.textContent = "";
        } else if (left === 0) {
            remainingElement.textContent = "All done";
        } else {
            remainingElement.textContent = `${left} ${left === 1 ? "task" : "tasks"} left`;
        }
    };

    const render = () => {
        const section = sections[currentSection];
        titleElement.textContent = section.title;
        periodElement.textContent = section.period();

        const tasks = loadTasks().filter((task) =>
            section.includes(task) && task.text.toLowerCase().includes(searchQuery)
        );
        taskContainer.replaceChildren(...(tasks.length ? tasks.map(createCard) : [createEmptyMessage()]));
        updateSummary();
    };

    const addTask = () => {
        const text = textInput.value.trim();
        const date = dateInput.value;

        if (text === "" || date === "") {
            swal({
                title: "Error",
                text: "Please enter both task and due date!",
                icon: "error",
            });
            return;
        }

        const id = Date.now() + Math.floor(Math.random() * 1000);
        saveTask({ id, text, date, completed: false, timestamp: Date.now() });

        textInput.value = "";
        dateInput.value = today();
        searchInput.value = "";
        searchQuery = "";
        render();
    };

    addForm.addEventListener("submit", (event) => {
        event.preventDefault();
        addTask();
    });

    const editTask = (card, task) => {
        const textButton = card.querySelector(".task-text");
        const input = document.createElement("input");
        input.type = "text";
        input.className = "task-edit";
        input.value = task.text;
        input.setAttribute("aria-label", "Edit task");

        let finished = false;
        const finish = (save) => {
            if (finished) return;
            finished = true;

            const latest = readTask(card.dataset.taskId);
            if (!latest) return;

            const text = input.value.trim();
            if (save && text !== "") {
                latest.text = text;
                saveTask(latest);
            }
            input.replaceWith(textButton);
            showTaskText(card, latest);
        };

        input.addEventListener("keydown", (event) => {
            if (event.isComposing || (event.key !== "Enter" && event.key !== "Escape")) return;
            event.preventDefault();
            finish(event.key === "Enter");
            textButton.focus();
        });
        input.addEventListener("blur", () => finish(true));

        textButton.replaceWith(input);
        input.focus();
    };

    const findTask = (element) => {
        const card = element.closest(".card");
        return card ? readTask(card.dataset.taskId) : null;
    };

    taskContainer.addEventListener("click", (event) => {
        const task = findTask(event.target);
        if (!task) return;

        if (event.target.closest(".delete")) {
            swal({
                title: "Delete current task?",
                text: "Once deleted, you will not be able to recover this task!",
                icon: "warning",
                buttons: true,
                dangerMode: true,
            }).then((willDelete) => {
                if (willDelete) {
                    localStorage.removeItem(task.id);
                    render();
                    swal("Poof! Your task has been deleted!", { icon: "success" });
                }
            });
        }

        if (event.target.closest(".task-text")) {
            editTask(event.target.closest(".card"), task);
        }

        if (event.target.closest(".date")) {
            const picker = event.target.closest(".card").querySelector(".date-picker");
            if (picker.showPicker) {
                picker.showPicker();
            } else {
                picker.click();
            }
        }
    });

    taskContainer.addEventListener("change", (event) => {
        const task = findTask(event.target);
        if (!task) return;

        if (event.target.type === "checkbox") {
            task.completed = event.target.checked;
            saveTask(task);
            event.target.nextElementSibling.classList.toggle("done", task.completed);
            showDueDate(event.target.closest(".card"), task);
            updateSummary();
        }

        if (event.target.classList.contains("date-picker")) {
            const newDate = event.target.value;
            if (!newDate || newDate === task.date) return;

            swal({
                title: "Are you sure?",
                text: `Update the due date from ${friendlyDate(task.date)} to ${friendlyDate(newDate)}.`,
                icon: "info",
                buttons: ["Cancel", "Yes"],
            }).then((willChangeDate) => {
                if (willChangeDate) {
                    saveTask({ ...task, date: newDate });
                }
                render();
            });
        }
    });

    const setMenuOpen = (open) => {
        taskMenu.hidden = !open;
        menuButton.setAttribute("aria-expanded", open);
    };

    menuButton.addEventListener("click", () => setMenuOpen(taskMenu.hidden));

    newPhotosButton.addEventListener("click", () => {
        setMenuOpen(false);
        showNewPhotos();
    });

    deleteAllButton.addEventListener("click", () => {
        setMenuOpen(false);
        swal({
            title: "Delete all tasks?",
            text: "Once deleted, you will not be able to recover them!",
            icon: "warning",
            buttons: true,
            dangerMode: true,
        }).then((willDelete) => {
            if (willDelete) {
                loadTasks().forEach((task) => localStorage.removeItem(task.id));
                render();
                swal("All tasks have been deleted!", { icon: "success" });
            }
        });
    });

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            searchQuery = searchInput.value.trim().toLowerCase();
            render();
            closeSidebar();
        }
    });

    searchInput.addEventListener("input", () => {
        if (searchInput.value === "" && searchQuery !== "") {
            searchQuery = "";
            render();
        }
    });

    const closeSidebar = () => containerLeft.classList.remove("open");

    Object.entries(sectionLinks).forEach(([id, section]) => {
        document.getElementById(id).addEventListener("click", () => {
            currentSection = section;
            render();
            closeSidebar();
        });
    });

    burgerIcon.addEventListener("click", () => containerLeft.classList.toggle("open"));

    document.body.addEventListener("click", (event) => {
        const target = event.target;
        if (!containerLeft.contains(target) && !burgerIcon.contains(target)) {
            closeSidebar();
        }
        if (!menuButton.contains(target) && !taskMenu.contains(target)) {
            setMenuOpen(false);
        }
    });

    const getUserPreferences = () =>
        JSON.parse(localStorage.getItem("userPreferences")) ||
        { name: "User Name", email: "user@example.com" };

    const displayProfileData = () => {
        const { name, email } = getUserPreferences();
        document.getElementById("name").textContent = name;
        document.getElementById("email").textContent = email;
    };

    const promptForNameAndEmail = () => {
        swal({
            title: "Enter your information",
            content: {
                element: "div",
                attributes: {
                    innerHTML: `
                        <label class="field">Name
                            <input type="text" id="swal-input-name" autocomplete="name">
                        </label>
                        <label class="field">Email
                            <input type="email" id="swal-input-email" autocomplete="email">
                        </label>`,
                },
            },
            buttons: { cancel: "Cancel", confirm: "Save" },
            closeOnClickOutside: false,
        }).then((confirmed) => {
            if (!confirmed) return;

            const name = document.getElementById("swal-input-name").value.trim();
            const email = document.getElementById("swal-input-email").value.trim();
            localStorage.setItem("userPreferences", JSON.stringify({
                name: name || "User Name",
                email: email || "user@example.com",
            }));
            displayProfileData();
        });
    };

    logoutLink.addEventListener("click", () => {
        swal({
            title: "Are you sure?",
            text: "Logging out will delete your profile name and email.",
            icon: "warning",
            buttons: ["Cancel", "Log out"],
            dangerMode: true,
        }).then((willLogout) => {
            if (willLogout) {
                localStorage.removeItem("userPreferences");
                window.location.reload();
            }
        });
    });

    dateInput.value = today();
    displayProfileData();
    render();

    if (!localStorage.getItem("userPreferences")) {
        promptForNameAndEmail();
    }
});
