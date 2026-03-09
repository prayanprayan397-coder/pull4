function WeatherApp(){

this.apiKey="YOUR_API_KEY";

this.searchInput=document.getElementById("searchInput");
this.searchBtn=document.getElementById("searchBtn");

this.weatherContainer=document.getElementById("weatherContainer");
this.forecastContainer=document.getElementById("forecastContainer");

this.recentContainer=document.getElementById("recentSearches");
this.clearBtn=document.getElementById("clearHistory");

this.recentSearches=[];

}

WeatherApp.prototype.init=function(){

this.loadRecentSearches();
this.loadLastCity();

this.searchBtn.addEventListener(
"click",
this.handleSearch.bind(this)
);

this.clearBtn.addEventListener(
"click",
this.clearHistory.bind(this)
);

};

WeatherApp.prototype.handleSearch=function(){

const city=this.searchInput.value.trim();

if(!city)return;

this.getWeather(city);

};

WeatherApp.prototype.getWeather=async function(city){

try{

this.showLoading();

const weatherURL=
`https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${this.apiKey}`;

const forecastURL=
`https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${this.apiKey}`;

const [weatherRes,forecastRes]=await Promise.all([
fetch(weatherURL),
fetch(forecastURL)
]);

const weatherData=await weatherRes.json();
const forecastData=await forecastRes.json();

this.displayWeather(weatherData);

const forecast=this.processForecastData(
forecastData.list
);

this.displayForecast(forecast);

this.saveRecentSearch(city);

localStorage.setItem("lastCity",city);

}

catch(err){

this.weatherContainer.innerHTML="City not found";

}

};

WeatherApp.prototype.displayWeather=function(data){

const icon=data.weather[0].icon;

this.weatherContainer.innerHTML=`
<h2>${data.name}</h2>
<img src="https://openweathermap.org/img/wn/${icon}@2x.png">
<h3>${data.main.temp}°C</h3>
<p>${data.weather[0].description}</p>
`;

};

WeatherApp.prototype.processForecastData=function(list){

const daily=list.filter(item =>
item.dt_txt.includes("12:00:00")
);

return daily.slice(0,5);

};

WeatherApp.prototype.displayForecast=function(data){

this.forecastContainer.innerHTML="";

data.forEach(day=>{

const date=new Date(day.dt_txt);

const dayName=date.toLocaleDateString(
"en-US",{weekday:"long"}
);

const icon=day.weather[0].icon;

this.forecastContainer.innerHTML+=`
<div class="forecast-card">
<h4>${dayName}</h4>
<img src="https://openweathermap.org/img/wn/${icon}.png">
<p>${day.main.temp}°C</p>
<p>${day.weather[0].description}</p>
</div>
`;

});

};

WeatherApp.prototype.showLoading=function(){

this.weatherContainer.innerHTML="Loading...";

};

WeatherApp.prototype.saveRecentSearch=function(city){

city=city.charAt(0).toUpperCase()+city.slice(1);

this.recentSearches=
this.recentSearches.filter(c=>c!==city);

this.recentSearches.unshift(city);

if(this.recentSearches.length>5){

this.recentSearches.pop();

}

localStorage.setItem(
"recentSearches",
JSON.stringify(this.recentSearches)
);

this.displayRecentSearches();

};

WeatherApp.prototype.loadRecentSearches=function(){

const data=localStorage.getItem("recentSearches");

if(data){

this.recentSearches=JSON.parse(data);

this.displayRecentSearches();

}

};

WeatherApp.prototype.displayRecentSearches=function(){

this.recentContainer.innerHTML="";

this.recentSearches.forEach(city=>{

const btn=document.createElement("button");

btn.className="recent-btn";

btn.textContent=city;

btn.addEventListener(
"click",
()=>this.getWeather(city)
);

this.recentContainer.appendChild(btn);

});

};

WeatherApp.prototype.loadLastCity=function(){

const city=localStorage.getItem("lastCity");

if(city){

this.getWeather(city);

}

};

WeatherApp.prototype.clearHistory=function(){

localStorage.removeItem("recentSearches");

this.recentSearches=[];

this.displayRecentSearches();

};

const app=new WeatherApp();
app.init();