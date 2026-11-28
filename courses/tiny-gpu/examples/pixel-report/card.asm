.in nx
slt r1, 0.75, r0
if r1
  mov r2, 1
else
  mov r2, 0.7
endif
out r2, r2, r2
