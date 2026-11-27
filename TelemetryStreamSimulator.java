import java.util.LinkedList;
import java.util.Queue;
import java.util.Random;

public class TelemetryStreamSimulator {

    static class ReeferUnit {
        String unitId;
        String cargo;
        double minTemp;
        double maxTemp;
        double currentTemp;
        Queue<Double> rollingWindow = new LinkedList<>();
        int windowSize = 6;

        ReeferUnit(String unitId, String cargo, double minTemp, double maxTemp, double initialTemp) {
            this.unitId = unitId;
            this.cargo = cargo;
            this.minTemp = minTemp;
            this.maxTemp = maxTemp;
            this.currentTemp = initialTemp;
        }

        void ingestReading(double newTemp) {
            this.currentTemp = newTemp;
            double zScore = computeZScore(newTemp);

            if (rollingWindow.size() >= windowSize) {
                rollingWindow.poll();
            }
            rollingWindow.offer(newTemp);

            evaluateAnomaly(zScore);
        }

        double computeZScore(double val) {
            if (rollingWindow.size() < 3) return 0.0;
            double sum = 0.0;
            for (double d : rollingWindow) sum += d;
            double mean = sum / rollingWindow.size();

            double sqDiffSum = 0.0;
            for (double d : rollingWindow) sqDiffSum += Math.pow(d - mean, 2);
            double stdDev = Math.sqrt(sqDiffSum / rollingWindow.size());
            if (stdDev < 0.1) stdDev = 0.1;

            return (val - mean) / stdDev;
        }

        void evaluateAnomaly(double zScore) {
            String status = "NORMAL";
            if (currentTemp > maxTemp || currentTemp < minTemp) {
                status = "CRITICAL_BREACH";
            } else if (Math.abs(zScore) >= 2.2) {
                status = "ML_THERMAL_DRIFT";
            }

            System.out.printf("[%s] Cargo: %-16s | Temp: %5.2f°C | Z-Score: %+5.2f | Status: %s%n",
                    unitId, cargo, currentTemp, zScore, status);
        }
    }

    public static void main(String[] args) throws InterruptedException {
        ReeferUnit vaccineTruck = new ReeferUnit("RF-101", "mRNA Vaccines", 2.0, 8.0, 4.5);
        Random random = new Random();

        System.out.println("=== ColdChain IoT Edge Telemetry Stream Started ===");
        for (int tick = 1; tick <= 15; tick++) {
            double delta = (tick > 8) ? (0.55 + random.nextDouble() * 0.3) : ((random.nextDouble() - 0.5) * 0.25);
            vaccineTruck.ingestReading(vaccineTruck.currentTemp + delta);
            Thread.sleep(700);
        }
    }
}
