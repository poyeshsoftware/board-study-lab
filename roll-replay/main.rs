// MIT · Poyesh Software
use bevy_app::{App, Update};
use bevy_ecs::prelude::*;
use std::collections::VecDeque;

#[derive(Message, Clone, Copy, Debug, PartialEq, Eq)]
struct Roll(u8, u8);

#[derive(Resource)]
struct Tape {
    pending: VecDeque<Roll>,
    per_tick: usize,
}

#[derive(Component)]
struct FaceSum(u8);

#[derive(Component, Default)]
struct Count(usize);

#[derive(Resource, Default, PartialEq, Eq, Debug)]
struct Audit {
    history: Vec<Roll>,
    ordered: [[usize; 6]; 6],
}

fn emit(mut tape: ResMut<Tape>, mut out: MessageWriter<Roll>) {
    for _ in 0..tape.per_tick {
        let Some(pair) = tape.pending.pop_front() else {
            break;
        };
        out.write(pair);
    }
}

// One reader belongs to this system, not to each entity.
fn histogram(mut rolls: MessageReader<Roll>, mut bins: Query<(&FaceSum, &mut Count)>) {
    for pair in rolls.read() {
        for (sum, mut n) in &mut bins {
            if sum.0 == pair.0 + pair.1 {
                n.0 += 1;
            }
        }
    }
}

// A different system sees the same stream, including the order of the dice.
fn remember(mut rolls: MessageReader<Roll>, mut audit: ResMut<Audit>) {
    for &pair in rolls.read() {
        audit.history.push(pair);
        audit.ordered[(pair.0 - 1) as usize][(pair.1 - 1) as usize] += 1;
    }
}

fn parse(line: &str) -> Result<VecDeque<Roll>, String> {
    let mut rolls = VecDeque::new();
    for (i, s) in line.split_ascii_whitespace().enumerate() {
        if i >= 4096 {
            return Err("Maximum 4096 rolls.".into());
        }
        match s.as_bytes() {
            [a @ b'1'..=b'6', b'-', b @ b'1'..=b'6'] => rolls.push_back(Roll(a - b'0', b - b'0')),
            _ => {
                return Err(format!(
                    "Roll {} must be two faces 1–6 separated by a hyphen.",
                    i + 1
                ));
            }
        }
    }
    if rolls.is_empty() {
        return Err("Expected one or more rolls, e.g. 2-5 5-2 6-6.".into());
    }
    Ok(rolls)
}

#[derive(Debug, PartialEq, Eq)]
struct Report {
    totals: [usize; 11],
    audit: Audit,
}

fn replay(line: &str, per_tick: usize) -> Result<Report, String> {
    if !(1..=4096).contains(&per_tick) {
        return Err("Batch size must be 1–4096.".into());
    }
    let pending = parse(line)?;
    let ticks = pending.len().div_ceil(per_tick);
    let mut app = App::new();
    app.insert_resource(Tape { pending, per_tick })
        .init_resource::<Audit>()
        .add_message::<Roll>()
        .add_systems(Update, (emit, (histogram, remember)).chain());
    for sum in 2..=12 {
        app.world_mut().spawn((FaceSum(sum), Count::default()));
    }
    // An empty update checks for accidental double counting by either reader.
    for _ in 0..=ticks {
        app.update();
    }
    let world = app.world_mut();
    let mut totals = [0; 11];
    let mut query = world.query::<(&FaceSum, &Count)>();
    for (sum, n) in query.iter(world) {
        totals[usize::from(sum.0 - 2)] = n.0;
    }
    let audit = world.remove_resource::<Audit>().expect("initialized above");
    Ok(Report { totals, audit })
}

fn run() -> Result<(), String> {
    let mut args = std::env::args().skip(1);
    let batch = args
        .next()
        .unwrap_or_else(|| "2".into())
        .parse()
        .map_err(|_| "Expected batch size, then rolls.")?;
    let args = args.collect::<Vec<_>>();
    let rolls = if args.is_empty() {
        String::from("2-5 5-2 6-6 2-5 1-3")
    } else {
        args.join(" ")
    };
    let result = replay(&rolls, batch)?;
    let n = result.audit.history.len();
    println!("{n} rolls in {} nonempty updates", n.div_ceil(batch));
    for (i, c) in result.totals.iter().enumerate() {
        println!("sum {:2}  {c}", i + 2)
    }
    println!("First die down, second across\n      1   2   3   4   5   6");
    for (i, row) in result.audit.ordered.iter().enumerate() {
        print!("{}  ", i + 1);
        for n in row {
            print!("{n:4}")
        }
        println!();
    }
    Ok(())
}
fn main() {
    if let Err(e) = run() {
        eprintln!("{e}");
        std::process::exit(2)
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn example() {
        let r = replay("2-5 5-2 6-6 2-5 1-3", 2).unwrap();
        assert_eq!(r.totals, [0, 0, 1, 0, 0, 3, 0, 0, 0, 0, 1]);
        assert_eq!(r.audit.ordered[1][4], 2);
        assert_eq!(r.audit.ordered[4][1], 1);
        assert_eq!(
            r.audit.history,
            vec![Roll(2, 5), Roll(5, 2), Roll(6, 6), Roll(2, 5), Roll(1, 3)]
        );
    }
    #[test]
    fn reject() {
        for s in [
            "", "  ", "2-9", "6-0", "0-2", "11-3", "1-1 1-", "1–2", "1.4",
        ] {
            assert!(replay(s, 1).is_err());
        }
        assert!(parse(&"1-2 ".repeat(4097)).is_err());
        assert!(replay("1-2", 0).is_err());
        assert!(replay("1-2", 4097).is_err());
    }
    #[test]
    fn all_pairs_and_rates() {
        let input = (1..=6)
            .flat_map(|x| (1..=6).map(move |y| format!("{x}-{y}")))
            .collect::<Vec<_>>()
            .join(" ");
        let r = replay(&input, 1).unwrap();
        assert_eq!(r.totals, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1]);
        assert_eq!(r.audit.ordered, [[1; 6]; 6]);
        for rate in [2, 3, 4, 5, 7, 11, 35, 36, 37, 4096] {
            assert_eq!(r, replay(&input, rate).unwrap());
        }
        assert_eq!(replay(&"6-6 ".repeat(4096), 4096).unwrap().totals[10], 4096);
    }
}
