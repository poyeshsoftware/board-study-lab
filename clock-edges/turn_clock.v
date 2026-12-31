// MIT - Poyesh Software - teaching model with AI assistance
// Five enabled ticks per side. All inputs are sampled on a rising edge.
module TurnClock(clk, reset, pause, tick, pass_a, pass_b, a, b, active_b, flag_a, flag_b);
  input clk, reset, pause, tick, pass_a, pass_b;
  output reg [2:0] a;
  output reg [2:0] b;
  output reg active_b;
  output flag_a, flag_b;
  assign flag_a = (a == 0);
  assign flag_b = (b == 0);

  always @(posedge clk) begin
    if (reset) begin
      a <= 3'd5;
      b <= 3'd5;
      active_b <= 1'b0;
    end else if (!pause && !flag_a && !flag_b) begin
      if (!active_b && pass_a && !pass_b)
        active_b <= 1'b1;
      else if (active_b && pass_b && !pass_a)
        active_b <= 1'b0;
      else if (tick) begin
        if (active_b)
          b <= b - 3'd1;
        else
          a <= a - 3'd1;
      end
    end
  end
endmodule
