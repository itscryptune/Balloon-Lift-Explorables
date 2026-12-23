# Balloon Lift Explorable

How many balloons would it take to lift you?

I made this interactive explorable to find out. You can change your weight, the number and size of the balloons, and even the gas inside them to see what happens.

Built with HTML, CSS and JavaScript for [Hack Club Explorables](https://explorables.hackclub.com/).

I made all the assests hope you love it !


## Run it locally

The site uses HTML, CSS and JavaScript.

With Python 3 installed, open a terminal in the folder containing `index.html` and run

```sh
python -m http.server 8000 --directory public
```

Open [localhost:8000](http://127.0.0.1:8000/) in your browser. On Windows, use `py` if `python` isn't available.

## Run the tests

With Node.js 22 or later installed, run

```sh
node --test
```

The tests check the buoyancy calculations, minimum balloon count, and how changes in balloon size and gas affect lift. The Node.js is only needed for test

## Disclosure
I used AI for learning and assistance at some places for guidance, planning, doubt solving, and error debugging. The development process is recorded in my `devlog.md`