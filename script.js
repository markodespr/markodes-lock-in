const STORAGE_KEY = "markodesFitness";
const GOALS = {
	calories: 2200,
	protein: 160,
	carbs: 230,
	fat: 70
};
const FOOD_PRESETS = [
	{
		name: "Grilled Chicken Panini",
		serving: "1 sandwich",
		calories: 653,
		protein: 69,
		carbs: 30,
		fat: 28,
	},
	{
		name: "Sweet Meat Burrito",
		serving: "1 medium burrito",
		calories: 650,
		protein: 35,
		carbs: 75,
		fat: 22
	},
	{
		name: "Sweet Potato Fries",
		serving: "1 side serving",
		calories: 300,
		protein: 2,
		carbs: 48,
		fat: 10
	},
	{
		name: "NY Strip Steak",
		serving: "8 oz cooked",
		calories: 509,
		protein: 74,
		carbs: 0,
		fat: 21
	},
	{
		name: "Omelette",
		serving: "2 eggs with cheese",
		calories: 375,
		protein: 30,
		carbs: 5,
		fat: 25
	}
];
const WEEK = [
	{ day: "Sunday", workout: "Rest / Recovery", description: "Rest, stretch, and recover." },
	{ day: "Monday", workout: "Push Day", description: "Chest, shoulders, and triceps." },
	{ day: "Tuesday", workout: "Pull Day", description: "Back, rear delts, and biceps." },
	{ day: "Wednesday", workout: "Leg Day", description: "Quads, hamstrings, glutes, and calves." },
	{ day: "Thursday", workout: "Rest / Recovery", description: "Light activity and recovery." },
	{ day: "Friday", workout: "Upper Body", description: "Chest, back, shoulders, and arms." },
	{ day: "Saturday", workout: "Lower Body", description: "Legs, glutes, and core." }
];

function getToday() {
	const now = new Date();
	const year = now.getFullYear();
	const month = String(now.getMonth() + 1).padStart(2, "0");
	const day = String(now.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function loadData() {
	try {
		return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {
			meals: [],
			weights: [],
			completedWorkouts: []
		};
	} catch {
		return { meals: [], weights: [], completedWorkouts: [] };
	}
}

let data = loadData();

function saveData() {
	localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function formatDate(dateString) {
	return new Date(dateString + "T12:00:00").toLocaleDateString(
		undefined,
		{ month: "short", day: "numeric", year: "numeric" }
	);
}

function getTodaysMeals() {
	return data.meals.filter(meal => meal.date === getToday());
}

function updateNutrition() {
	const meals = getTodaysMeals();
	const totals = meals.reduce((sum, meal) => {
		sum.calories += meal.calories;
		sum.protein += meal.protein;
		sum.carbs += meal.carbs;
		sum.fat += meal.fat;
		return sum;
	}, { calories: 0, protein: 0, carbs: 0, fat: 0 });
	document.getElementById("calories-total").textContent = totals.calories;
	document.getElementById("calories-remaining").textContent =
		Math.max(0, GOALS.calories - totals.calories);
	document.getElementById("protein-total").textContent = totals.protein;
	document.getElementById("carbs-total").textContent = totals.carbs;
	document.getElementById("fat-total").textContent = totals.fat;
	setProgress("calorie-bar", totals.calories, GOALS.calories);
	setProgress("protein-bar", totals.protein, GOALS.protein);
	setProgress("carbs-bar", totals.carbs, GOALS.carbs);
	setProgress("fat-bar", totals.fat, GOALS.fat);
    //update calorie consumed and calories remaining number color based on consumed calories
    const caloriesConsumedElem = document.getElementById("calories-total");
    const caloriesRemainingElem = document.getElementById("calories-remaining");
    if (totals.calories > GOALS.calories) {
        caloriesConsumedElem.style.color = "red";
        caloriesRemainingElem.style.color = "red";
    } else {
        caloriesConsumedElem.style.color = "white";
        caloriesRemainingElem.style.color = "white";
    } if (totals.calories >= 1900 && totals.calories <= 2200) {
        caloriesConsumedElem.style.color = "green";
        caloriesRemainingElem.style.color = "green";
    }
    //update protien consumed number color based on consumed protien
    const proteinConsumedElem = document.getElementById("protein-total");
    if (totals.protein > GOALS.protein) {
        proteinConsumedElem.style.color = "green";
    } else {
        proteinConsumedElem.style.color = "white";
    }
}

function setProgress(id, current, goal) {
	const percentage = Math.min(100, (current / goal) * 100);
	document.getElementById(id).style.width = percentage + "%";
}

function renderMeals() {
	const list = document.getElementById("meal-list");
	list.replaceChildren();
	const meals = getTodaysMeals();
	if (meals.length === 0) {
		const empty = document.createElement("p");
		empty.className = "empty-state";
		empty.textContent = "No meals logged yet. Add your first meal above.";
		list.appendChild(empty);
		return;
	}
	meals.forEach(meal => {
		const item = document.createElement("div");
		item.className = "meal-item";
		const info = document.createElement("div");
		const name = document.createElement("h4");
		name.textContent = meal.name;
		const macros = document.createElement("p");
		macros.textContent =
			`${meal.protein}g protein · ${meal.carbs}g carbs · ${meal.fat}g fat`;
		info.append(name, macros);
		const right = document.createElement("div");
		const calories = document.createElement("span");
		calories.className = "meal-calories";
		calories.textContent = `${meal.calories} kcal`;
		const remove = document.createElement("button");
		remove.className = "delete-btn";
		remove.type = "button";
		remove.textContent = "Remove";
		remove.addEventListener("click", () => deleteMeal(meal.id));
		right.append(calories, remove);
		item.append(info, right);
		list.appendChild(item);
	});
}

function deleteMeal(id) {
	data.meals = data.meals.filter(meal => meal.id !== id);
	saveData();
	renderMeals();
	updateNutrition();
}

function addMeal({ name, calories, protein, carbs, fat }) {
	data.meals.push({
		id: Date.now() + Math.random(),
		date: getToday(),
		name,
		calories,
		protein,
		carbs,
		fat
	});
	saveData();
	renderMeals();
	updateNutrition();
}

function renderFoodPresets() {
	const container = document.getElementById("food-presets");
	FOOD_PRESETS.forEach(food => {
		const button = document.createElement("button");
		button.className = "secondary-btn food-preset-btn";
		button.type = "button";
		button.textContent = food.name;
		button.title = `Add ${food.serving}`;
		button.addEventListener("click", () => {
			addMeal({
				name: `${food.name} (${food.serving})`,
				calories: food.calories,
				protein: food.protein,
				carbs: food.carbs,
				fat: food.fat
			});
		});
		container.appendChild(button);
	});
}

document.getElementById("meal-form").addEventListener("submit", event => {
	event.preventDefault();
	const name = document.getElementById("food-name").value.trim();
	const calories = Number(document.getElementById("food-calories").value);
	const protein = Number(document.getElementById("food-protein").value);
	const carbs = Number(document.getElementById("food-carbs").value);
	const fat = Number(document.getElementById("food-fat").value);
	if (!name || [calories, protein, carbs, fat].some(
		value => !Number.isFinite(value) || value < 0
	)) {
		alert("Please enter a food name and valid nutrition numbers.");
		return;
	}
	addMeal({
		name,
		calories,
		protein,
		carbs,
		fat
	});
	event.target.reset();
});

function renderWorkout() {
	const weekday = new Date().getDay();
	const workout = WEEK[weekday];
	const today = getToday();
	const isComplete = data.completedWorkouts.includes(today);
	document.getElementById("today-workout").textContent = workout.workout;
	document.getElementById("workout-description").textContent =
		workout.description;
	const button = document.getElementById("workout-button");
	button.textContent = isComplete
		? "✓ Workout completed"
		: "Mark workout complete";
	button.classList.toggle("completed", isComplete);
	button.onclick = () => {
		if (data.completedWorkouts.includes(today)) {
			data.completedWorkouts = data.completedWorkouts.filter(
				date => date !== today
			);
		} else {
			data.completedWorkouts.push(today);
		}
		saveData();
		renderWorkout();
		renderSchedule();
		updateStreak();
	};
}

function renderSchedule() {
	const container = document.getElementById("weekly-schedule");
	container.replaceChildren();
	const todayIndex = new Date().getDay();
	const today = getToday();
	WEEK.forEach((item, index) => {
		const row = document.createElement("div");
		row.className = "schedule-day";
		if (index === todayIndex) row.classList.add("active");
		const day = document.createElement("span");
		day.className = "day-name";
		day.textContent = item.day;
		const workout = document.createElement("span");
		workout.className = "day-workout";
		workout.textContent = item.workout;
		const status = document.createElement("span");
		status.className = "day-status";
		if (index === todayIndex && data.completedWorkouts.includes(today)) {
			row.classList.add("done");
			status.textContent = "✓ DONE";
		} else if (index === todayIndex) {
			status.textContent = "TODAY";
		} else {
			status.textContent = index === 0 || index === 4 ? "RECOVERY" : "PLANNED";
		}
		row.append(day, workout, status);
		container.appendChild(row);
	});
}

function updateStreak() {
	let streak = 0;
	const completed = new Set(data.completedWorkouts);
	// Count consecutive calendar days ending today or yesterday.
	const cursor = new Date();
	if (!completed.has(getToday())) {
		cursor.setDate(cursor.getDate() - 1);
	}
	while (true) {
		const year = cursor.getFullYear();
		const month = String(cursor.getMonth() + 1).padStart(2, "0");
		const day = String(cursor.getDate()).padStart(2, "0");
		const key = `${year}-${month}-${day}`;
		if (!completed.has(key)) break;
		streak++;
		cursor.setDate(cursor.getDate() - 1);
	}
	document.getElementById("streak-count").textContent = streak;
}

document.getElementById("weight-form").addEventListener("submit", event => {
	event.preventDefault();
	const input = document.getElementById("weight-input");
	const weight = Number(input.value);
	if (!Number.isFinite(weight) || weight <= 0 || weight > 1000) {
		alert("Please enter a valid weight.");
		return;
	}
	data.weights.push({
		date: getToday(),
		weight
	});
	saveData();
	input.value = "";
	renderWeights();
});

function renderWeights() {
	const latest = document.getElementById("latest-weight");
	const history = document.getElementById("weight-history");
	history.replaceChildren();
	if (data.weights.length === 0) {
		latest.innerHTML = '-- <small>lb</small>';
		const empty = document.createElement("p");
		empty.className = "empty-state";
		empty.textContent = "Your weight entries will appear here.";
		history.appendChild(empty);
		return;
	}
	const sorted = [...data.weights].sort((a, b) =>
		b.date.localeCompare(a.date)
	);
	latest.innerHTML = "";
	latest.append(document.createTextNode(sorted[0].weight.toFixed(1) + " "));
	const unit = document.createElement("small");
	unit.textContent = "lb";
	latest.appendChild(unit);
	sorted.slice(0, 7).forEach(entry => {
		const row = document.createElement("div");
		row.className = "weight-entry";
		const date = document.createElement("span");
		date.textContent = formatDate(entry.date);
		const value = document.createElement("strong");
		value.textContent = entry.weight.toFixed(1) + " lb";
		row.append(date, value);
		history.appendChild(row);
	});
}

function initializeDashboard() {
	document.getElementById("current-date").textContent =
		new Date().toLocaleDateString(undefined, {
			weekday: "short",
			month: "short",
			day: "numeric",
			year: "numeric"
		}).toUpperCase();
	renderFoodPresets();
	updateNutrition();
	renderMeals();
	renderWorkout();
	renderSchedule();
	renderWeights();
	updateStreak();
}

initializeDashboard();
