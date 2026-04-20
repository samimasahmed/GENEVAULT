require('@babel/register')({
  presets: ['@babel/preset-env', ['@babel/preset-react', { runtime: 'automatic' }]]
});
const App = require('./src/App').default;
const Home = require('./src/Home').default;
const Login = require('./src/Login').default;
const DashboardHome = require('./src/Dashboard/DashboardHome').default;

console.log('App:', App);
console.log('Home:', Home);
console.log('Login:', Login);
console.log('DashboardHome:', DashboardHome);
