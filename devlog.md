# How many balloons would it take to lift YOU?
## Devlog 

**Each Quotes below represent the work for one commit.**

> Set up the workspace. Started with a simple page and one stylesheet. Set up Git and used a local HTTP server to check that the page loads.

> I added the two balloon drawings as separate image files. Drew three balloons on canvas with curved strings, and checked the strings meet at one point.

> I added the opening choices, different replies and a back button. Drew the stick figure with balloons and checked both replies.

> I kept the calculations in a separate JavaScript module. Checked the units, balloon volume, lift, and the minimum number of balloons with Node's test runner. Used AI to learn and understand the topic and related calculations.

> I added the prediction experiment. Both balloons start at the same height, air one falls and helium one rises. Added the two force arrows so it is easier to see why.

> I added the weight input and the single balloon experiment. Added the smiling stick figure and checked the lower and upper limits and that typing a weight and using the arrows both work.

> I connected the number input, slider and buttons to the same count. Added the minimum-count calculation, and made the stick figure react to the result. Also grouped the balloons in the drawing and checked both sides of the lift threshold.

> I added the size comparison. Doubling the diameter gives eight times the volume, but also four times the assumed rubber mass. The number of balloons updates without losing the person's weight. Used AI for calculation help

> I added the gas choice. Hydrogen lifts the figure higher in the illustration, carbon dioxide brings it down, and helium lifts it. Tried the three choices and checked the warning.

> I added the final calculation and Try again. Checked that starting over clears the previous weight, prediction, balloon count, size and gas choices.

> I ran through the whole story with different inputs, including going back and starting over. Stress tested it. Added more tests covering small and large diameters, different masses and gases that cannot lift the rider.

> I created the README.md.

> I fixed two issues I noticed while testing. Changing the weight or balloon size didn't reset the gas comparison, and clearing the balloon count input reset it to 1 instead of keeping the previous value. 