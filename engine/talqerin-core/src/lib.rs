#![deny(unsafe_op_in_unsafe_fn)]

const MAX_PARTICLES: usize = 4096;
const GOLDEN_ANGLE: f64 = 2.399_963_229_728_653;
const TAU: f64 = core::f64::consts::TAU;

static mut OUTPUT: [f32; MAX_PARTICLES * 3] = [0.0; MAX_PARTICLES * 3];

#[inline]
fn mix32(value: u32) -> u32 {
    let mut value = value.wrapping_add(0x9E37_79B9);
    value = (value ^ (value >> 16)).wrapping_mul(0x85EB_CA6B);
    value = (value ^ (value >> 13)).wrapping_mul(0xC2B2_AE35);
    value ^ (value >> 16)
}

#[inline]
fn unit_interval(value: u32) -> f64 {
    f64::from(mix32(value)) / f64::from(u32::MAX)
}

/// Fill a packed XYZ buffer with a seeded Fibonacci-lattice shell.
///
/// The angular samples use a golden-angle sequence for near-uniform coverage
/// of a sphere. A stable integer mixer introduces bounded radial variation
/// without making the output depend on platform RNG state.
fn fibonacci_shell_into(
    output: &mut [f32],
    count: usize,
    seed: u32,
    radius: f64,
) -> usize {
    if count == 0
        || count > MAX_PARTICLES
        || output.len() < count * 3
        || !radius.is_finite()
        || radius <= 0.0
    {
        return 0;
    }

    let phase = unit_interval(seed) * TAU;
    let denominator = count as f64;

    for index in 0..count {
        let normalized = (index as f64 + 0.5) / denominator;
        let y = 1.0 - 2.0 * normalized;
        let horizontal = (1.0 - y * y).max(0.0).sqrt();
        let angle = GOLDEN_ANGLE * index as f64 + phase;

        let index_seed = seed ^ (index as u32).wrapping_mul(0x9E37_79B9);
        let radial_jitter = 0.82 + unit_interval(index_seed) * 0.38;
        let shell_radius = radius * radial_jitter;
        let offset = index * 3;

        output[offset] = (horizontal * angle.cos() * shell_radius) as f32;
        output[offset + 1] = (y * shell_radius) as f32;
        output[offset + 2] = (horizontal * angle.sin() * shell_radius) as f32;
    }

    count
}

#[unsafe(no_mangle)]
pub extern "C" fn talqerin_engine_version() -> u32 {
    1
}

#[unsafe(no_mangle)]
pub extern "C" fn talqerin_particle_capacity() -> u32 {
    MAX_PARTICLES as u32
}

/// Return the address of the fixed output buffer in WebAssembly linear memory.
#[unsafe(no_mangle)]
pub extern "C" fn talqerin_particle_buffer_ptr() -> u32 {
    core::ptr::addr_of_mut!(OUTPUT) as *mut f32 as usize as u32
}

/// Generate `count` deterministic XYZ particles into the exported output buffer.
/// Returns zero for invalid input, otherwise the number of generated points.
#[unsafe(no_mangle)]
pub extern "C" fn talqerin_generate_fibonacci_shell(
    count: u32,
    seed: u32,
    radius: f32,
) -> u32 {
    let count = count as usize;
    if count == 0 || count > MAX_PARTICLES || !radius.is_finite() || radius <= 0.0 {
        return 0;
    }

    let output_ptr = core::ptr::addr_of_mut!(OUTPUT).cast::<f32>();
    // The buffer is private to this module and the worker invokes this function
    // synchronously, so no overlapping mutable access is created.
    let output = unsafe {
        core::slice::from_raw_parts_mut(output_ptr, MAX_PARTICLES * 3)
    };

    fibonacci_shell_into(output, count, seed, f64::from(radius)) as u32
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn output_is_deterministic_for_a_seed() {
        let mut first = [0.0_f32; 96];
        let mut second = [0.0_f32; 96];

        assert_eq!(fibonacci_shell_into(&mut first, 32, 0x5441_4C51, 2.8), 32);
        assert_eq!(fibonacci_shell_into(&mut second, 32, 0x5441_4C51, 2.8), 32);
        assert_eq!(first, second);
    }

    #[test]
    fn different_seeds_produce_different_fields() {
        let mut first = [0.0_f32; 96];
        let mut second = [0.0_f32; 96];

        fibonacci_shell_into(&mut first, 32, 17, 2.8);
        fibonacci_shell_into(&mut second, 32, 18, 2.8);
        assert_ne!(first, second);
    }

    #[test]
    fn points_are_finite_and_within_the_radial_jitter_bounds() {
        let count = 1024;
        let radius = 2.8_f64;
        let mut output = vec![0.0_f32; count * 3];

        assert_eq!(fibonacci_shell_into(&mut output, count, 1234, radius), count);

        for point in output.chunks_exact(3) {
            assert!(point.iter().all(|value| value.is_finite()));
            let measured = (f64::from(point[0]).powi(2)
                + f64::from(point[1]).powi(2)
                + f64::from(point[2]).powi(2))
            .sqrt();
            assert!(measured >= radius * 0.819);
            assert!(measured <= radius * 1.201);
        }
    }

    #[test]
    fn fibonacci_latitudes_are_balanced_around_the_equator() {
        let count = 1024;
        let mut output = vec![0.0_f32; count * 3];
        fibonacci_shell_into(&mut output, count, 42, 1.0);

        let mean_direction_y = output
            .chunks_exact(3)
            .map(|point| {
                let x = f64::from(point[0]);
                let y = f64::from(point[1]);
                let z = f64::from(point[2]);
                let measured_radius = (x * x + y * y + z * z).sqrt();
                y / measured_radius
            })
            .sum::<f64>()
            / count as f64;
        assert!(mean_direction_y.abs() < 1.0e-6);
    }

    #[test]
    fn invalid_inputs_are_rejected_without_writing() {
        let mut output = [7.0_f32; 12];
        assert_eq!(fibonacci_shell_into(&mut output, 0, 1, 1.0), 0);
        assert_eq!(fibonacci_shell_into(&mut output, 5, 1, 1.0), 0);
        assert_eq!(fibonacci_shell_into(&mut output, 4, 1, f64::NAN), 0);
        assert_eq!(fibonacci_shell_into(&mut output, 4, 1, -1.0), 0);
        assert!(output.iter().all(|value| *value == 7.0));
    }
}
