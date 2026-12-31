`timescale 1ns/1ps
module check;
  reg clk, reset, pause, tick, pass_a, pass_b;
  wire [2:0] a,b;
  wire active_b,flag_a,flag_b;
  TurnClock dut(clk,reset,pause,tick,pass_a,pass_b,a,b,active_b,flag_a,flag_b);
  integer tests,failures,ia,ib,side,c,ea,eb,es;

  task compare;
    begin
      #2 clk=1; #2;
      if (a !== ea[2:0] || b !== eb[2:0] || active_b !== es[0] ||
          flag_a !== (ea==0) || flag_b !== (eb==0)) begin
        failures=failures+1;
        $display("Mismatch at case %d, expected %d %d %d, got %d %d %d",tests,ea,eb,es,a,b,active_b);
      end
      tests=tests+1;
      #1 clk=0; #5;
    end
  endtask

  task step;
    input [4:0] controls;
    input [2:0] aa,bb;
    input ss;
    begin
      {reset,pause,tick,pass_a,pass_b}=controls;
      ea=aa;eb=bb;es=ss;compare;
    end
  endtask

  initial begin
    clk=0; tests=0; failures=0;
    if ($test$plusargs("trace")) begin
      $dumpfile("turn_clock.vcd"); $dumpvars(1,dut);
    end
    step(5'b11111,5,5,0);
    step(5'b00100,4,5,0);
    step(5'b00110,4,5,1);
    step(5'b01101,4,5,1);
    step(5'b00111,4,4,1);
    step(5'b00110,4,3,1);
    step(5'b00100,4,2,1);
    step(5'b00100,4,1,1);
    step(5'b00101,4,1,0);
    step(5'b00010,4,1,1);
    step(5'b00100,4,0,1);
    step(5'b00101,4,0,1);
    step(5'b10000,5,5,0);
    if (!$test$plusargs("trace")) begin
      for(ia=0;ia<=5;ia=ia+1)
      for(ib=0;ib<=5;ib=ib+1)
      for(side=0;side<=1;side=side+1)
      for(c=0;c<32;c=c+1) begin
        // Inject a pre-state only in this testbench, before the edge.
        dut.a=ia[2:0];dut.b=ib[2:0];dut.active_b=side[0];
        {reset,pause,tick,pass_a,pass_b}=c[4:0];ea=ia;eb=ib;es=side;
        if(reset) begin ea=5;eb=5;es=0;end
        else if(ia*ib>0 && !pause) begin
          case ({side[0],pass_a,pass_b})
            3'b010,3'b101: es=1-side;
            default: begin ea=ia-(1-side)*tick;eb=ib-side*tick; end
          endcase
        end
        compare;
      end
    end
    if(failures>0) $fatal(1,"Failed %0d cases",failures);
    $display("PASS %0d cases",tests);
    $finish;
  end
endmodule
