# Which parcel desk kept people waiting?

**00:00**

*On screen [output]: Both dispatch tickets show the number of parcels dispatched in the sealed replay.*

Welcome to Free to Learn. You run a parcel desk with two pickup lanes. A printed sorting table and a small trained model both send every parcel out. Which one kept people waiting longer? Watch what happens to the next parcel.

**00:25**

*On screen [output]: Work left at the next arrival in the west lane compares the two policies on the first sealed shift.*

The table sends westbound parcels west. This one has a detour. East would clear it sooner. Look at the next arrival. The table still has work lined up in the west lane. The trained model noticed the detour and sent that parcel east. Its lanes are clear.

**00:52**

*On screen [output]: A separate guard probe projects the load beyond the lane limit. The rejected parcel takes the west lane.*

Try a different arrival. East already has eight units of work. The lane holds nine. The quick model suggests east. Preview the load before you send the parcel. Ten would overflow. The rule blocks that move. A slower planner finds room in the other lane.

**01:20**

*On screen [output]: Whole shift tickets are divided into training, calibration and sealed test groups.*

A shift is one sequence of arrivals. Neighbors in the sequence share the same queues. If half a shift slips into practice and half into the exam, the exam can reward remembering that shift. Train on whole shifts. On others, measure how often confident guesses are wrong. Set the lowest score you trust. Below it, ask the planner, even if both lanes have room. Keep the final shifts sealed.

**02:01**

*On screen [output]: The three bars use total wait from the three closed-loop replays with equal dispatch counts.*

Now open those sealed shifts. Give every desk the same arrivals. Let its own choices build its queues. Try a sorting table, a tree that asks whether the label says west, and the trained model. Add the work ahead of each parcel, including its own. A shorter bar means less total waiting in this simulation.

**02:34**

*On screen [picture]: An east-lane closure poses a new case for the learner to replay.*

The trained model cut waiting here. Tomorrow a pickup lane might close. Before choosing a winner again, predict which desk will ask for help. Replay the closure with the same rules. A desk that defers a parcel skips its wait. Compare both the waiting time and the number dispatched.
