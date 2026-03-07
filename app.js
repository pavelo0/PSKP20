const express = require('express');
const { engine } = require('express-handlebars');
const bodyParser = require('body-parser');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = process.env.VERCEL
	? path.join('/tmp', 'data.json')
	: path.join(__dirname, 'data.json');

app.engine(
	'handlebars',
	engine({
		layoutsDir: path.join(__dirname, 'views/layouts'),
		partialsDir: path.join(__dirname, 'views/partials'),
		defaultLayout: 'main',
		helpers: {
			cancelButton() {
				return '<a href="/" class="btn btn-cancel">Отказаться</a>';
			}
		}
	})
);
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function readData() {
	try {
		const data = fs.readFileSync(DATA_FILE, 'utf8');
		return JSON.parse(data);
	} catch (e) {
		const defaultData = {
			contacts: [
				{ id: '1', name: 'Петров В.В.', phone: '22233344' },
				{ id: '2', name: 'Сидоров С.С.', phone: '3334455' },
				{ id: '3', name: 'Алексеев А.А.', phone: '444555CC' }
			]
		};
		if (process.env.VERCEL) {
			writeData(defaultData);
			return defaultData;
		}
		throw e;
	}
}

function writeData(data) {
	fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

app.get('/', (req, res) => {
	const data = readData();
	res.render('index', { contacts: data.contacts });
});

app.get('/Add', (req, res) => {
	const data = readData();
	res.render('add', { contacts: data.contacts, disabled: true });
});

app.post('/Add', (req, res) => {
	const data = readData();
	const newContact = {
		id: String(Date.now()),
		name: req.body.name,
		phone: req.body.phone
	};
	data.contacts.push(newContact);
	writeData(data);
	res.redirect('/');
});

app.get('/Update', (req, res) => {
	const data = readData();
	const contactId = req.query.id;
	const contact = data.contacts.find(c => c.id === contactId);
	if (!contact) return res.redirect('/');
	res.render('update', {
		contacts: data.contacts,
		selectedContact: contact,
		disabled: true
	});
});

app.post('/Update', (req, res) => {
	const data = readData();
	const contactId = req.body.id;
	const idx = data.contacts.findIndex(c => c.id === contactId);
	if (idx !== -1) {
		data.contacts[idx].name = req.body.name;
		data.contacts[idx].phone = req.body.phone;
		writeData(data);
	}
	res.redirect('/');
});

app.post('/Delete', (req, res) => {
	const data = readData();
	data.contacts = data.contacts.filter(c => c.id !== req.body.id);
	writeData(data);
	res.redirect('/');
});

module.exports = app;

if (require.main === module) {
	app.listen(PORT, () => {
		console.log(`Server is running on http://localhost:${PORT}`);
	});
}
