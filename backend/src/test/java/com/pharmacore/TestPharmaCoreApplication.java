package com.pharmacore;

import org.springframework.boot.SpringApplication;

public class TestPharmaCoreApplication {

	public static void main(String[] args) {
		SpringApplication.from(PharmaCoreApplication::main).with(TestcontainersConfiguration.class).run(args);
	}

}
